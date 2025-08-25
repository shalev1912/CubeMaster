import type { Express } from "express";
import { createServer, type Server } from "http";
import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import session from "express-session";
import MemoryStore from "memorystore";
import bcrypt from "bcrypt";
import { z } from "zod";
import { storage } from "./storage";
import { setupWebSocket } from "./websocket";
import { requireAuth } from "./auth";

const MemoryStoreSession = MemoryStore(session);

// Validation schemas
const loginSchema = z.object({
  username: z.string().min(1),
  password: z.string().min(1)
});

const registerSchema = z.object({
  username: z.string().min(3).max(20),
  password: z.string().min(6)
});

const gameResultSchema = z.object({
  time: z.number().min(0),
  moves: z.number().min(0),
  solved: z.boolean()
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Session configuration
  app.use(
    session({
      store: new MemoryStoreSession({
        checkPeriod: 86400000, // prune expired entries every 24h
      }),
      secret: process.env.SESSION_SECRET || "rubiks-cube-secret-key",
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: false, // Set to true in production with HTTPS
        maxAge: 24 * 60 * 60 * 1000, // 24 hours
      },
    })
  );

  // Passport configuration
  app.use(passport.initialize());
  app.use(passport.session());

  // Local strategy for username/password authentication
  passport.use(
    new LocalStrategy(async (username, password, done) => {
      try {
        const user = await storage.getUserByUsername(username);
        if (!user) {
          return done(null, false, { message: "User not found" });
        }

        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
          return done(null, false, { message: "Invalid password" });
        }

        return done(null, user);
      } catch (error) {
        return done(error);
      }
    })
  );

  passport.serializeUser((user: any, done) => {
    done(null, user.id);
  });

  passport.deserializeUser(async (id: number, done) => {
    try {
      const user = await storage.getUser(id);
      done(null, user);
    } catch (error) {
      done(error);
    }
  });

  // Authentication routes
  app.post("/api/auth/register", async (req, res) => {
    try {
      const { username, password } = registerSchema.parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ message: "Username already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Create user
      const user = await storage.createUser({
        username,
        password: hashedPassword,
        coins: 1000, // Starting coins
        ownedSkins: JSON.stringify(["classic"]),
        ownedTypes: JSON.stringify(["classic3x3"])
      });

      // Auto-login after registration
      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login after registration failed" });
        }
        
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Registration error:", error);
      res.status(500).json({ message: "Registration failed" });
    }
  });

  app.post("/api/auth/login", (req, res, next) => {
    try {
      loginSchema.parse(req.body);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
    }

    passport.authenticate("local", (err: any, user: any, info: any) => {
      if (err) {
        return res.status(500).json({ message: "Authentication error" });
      }
      if (!user) {
        return res.status(401).json({ message: info?.message || "Authentication failed" });
      }

      req.login(user, (err) => {
        if (err) {
          return res.status(500).json({ message: "Login failed" });
        }
        
        const { password: _, ...userWithoutPassword } = user;
        res.json(userWithoutPassword);
      });
    })(req, res, next);
  });

  app.post("/api/auth/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        return res.status(500).json({ message: "Logout failed" });
      }
      res.json({ message: "Logged out successfully" });
    });
  });

  app.get("/api/auth/me", requireAuth, (req, res) => {
    const { password: _, ...userWithoutPassword } = req.user as any;
    res.json(userWithoutPassword);
  });

  // Game statistics routes
  app.post("/api/game/result", requireAuth, async (req, res) => {
    try {
      const { time, moves, solved } = gameResultSchema.parse(req.body);
      const userId = (req.user as any).id;

      if (solved) {
        await storage.recordGameResult(userId, time, moves);
      }

      res.json({ message: "Game result recorded" });
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid input", errors: error.errors });
      }
      console.error("Game result error:", error);
      res.status(500).json({ message: "Failed to record game result" });
    }
  });

  // Leaderboard routes
  app.get("/api/leaderboard/best-times", async (req, res) => {
    try {
      const leaderboard = await storage.getBestTimesLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get("/api/leaderboard/average-times", async (req, res) => {
    try {
      const leaderboard = await storage.getAverageTimesLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  app.get("/api/leaderboard/total-solves", async (req, res) => {
    try {
      const leaderboard = await storage.getTotalSolvesLeaderboard();
      res.json(leaderboard);
    } catch (error) {
      console.error("Leaderboard error:", error);
      res.status(500).json({ message: "Failed to fetch leaderboard" });
    }
  });

  // Shop routes
  app.post("/api/shop/purchase-skin", requireAuth, async (req, res) => {
    try {
      const { skinId } = req.body;
      const userId = (req.user as any).id;

      const result = await storage.purchaseSkin(userId, skinId);
      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }

      res.json({ message: "Skin purchased successfully" });
    } catch (error) {
      console.error("Purchase error:", error);
      res.status(500).json({ message: "Purchase failed" });
    }
  });

  app.post("/api/shop/purchase-type", requireAuth, async (req, res) => {
    try {
      const { typeId } = req.body;
      const userId = (req.user as any).id;

      const result = await storage.purchaseType(userId, typeId);
      if (!result.success) {
        return res.status(400).json({ message: result.error });
      }

      res.json({ message: "Cube type purchased successfully" });
    } catch (error) {
      console.error("Purchase error:", error);
      res.status(500).json({ message: "Purchase failed" });
    }
  });

  // User profile routes
  app.get("/api/user/profile", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const { password: _, ...userWithoutPassword } = user;
      res.json(userWithoutPassword);
    } catch (error) {
      console.error("Profile error:", error);
      res.status(500).json({ message: "Failed to fetch profile" });
    }
  });

  app.put("/api/user/profile", requireAuth, async (req, res) => {
    try {
      const userId = (req.user as any).id;
      const updates = req.body;

      // Only allow certain fields to be updated
      const allowedUpdates = ['ownedSkins', 'ownedTypes'];
      const filteredUpdates: any = {};
      
      for (const key of allowedUpdates) {
        if (updates[key] !== undefined) {
          filteredUpdates[key] = updates[key];
        }
      }

      await storage.updateUser(userId, filteredUpdates);
      res.json({ message: "Profile updated successfully" });
    } catch (error) {
      console.error("Profile update error:", error);
      res.status(500).json({ message: "Failed to update profile" });
    }
  });

  // Health check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", timestamp: new Date().toISOString() });
  });

  const httpServer = createServer(app);
  
  // Setup WebSocket for multiplayer
  setupWebSocket(httpServer);

  return httpServer;
}
