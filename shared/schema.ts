import { pgTable, text, serial, integer, boolean, timestamp, real } from "drizzle-orm/pg-core";
import { createInsertSchema, createSelectSchema } from "drizzle-zod";
import { z } from "zod";

// Users table with game-specific fields
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  coins: integer("coins").notNull().default(1000),
  bestTime: integer("best_time"), // in milliseconds
  averageTime: integer("average_time"), // in milliseconds
  totalSolves: integer("total_solves").notNull().default(0),
  ownedSkins: text("owned_skins").notNull().default('["classic"]'), // JSON array
  ownedTypes: text("owned_types").notNull().default('["classic3x3"]'), // JSON array
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

// Game sessions table to track individual solving sessions
export const gameSessions = pgTable("game_sessions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  solveTime: integer("solve_time").notNull(), // in milliseconds
  moves: integer("moves").notNull(),
  cubeType: text("cube_type").notNull().default("classic3x3"),
  scramble: text("scramble"), // The scramble sequence used
  solution: text("solution"), // The moves made to solve
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// Leaderboard entries (can be computed from game_sessions but cached for performance)
export const leaderboards = pgTable("leaderboards", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  category: text("category").notNull(), // "best_time", "average_time", "total_solves"
  value: integer("value").notNull(), // time in ms or count
  rank: integer("rank").notNull(),
  cubeType: text("cube_type").notNull().default("classic3x3"),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

// Multiplayer rooms
export const multiplayerRooms = pgTable("multiplayer_rooms", {
  id: serial("id").primaryKey(),
  roomId: text("room_id").notNull().unique(),
  name: text("name").notNull(),
  hostId: integer("host_id").notNull().references(() => users.id),
  maxPlayers: integer("max_players").notNull().default(2),
  isPrivate: boolean("is_private").notNull().default(false),
  status: text("status").notNull().default("waiting"), // waiting, playing, finished
  gameData: text("game_data"), // JSON data for game state
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow()
});

// Multiplayer game results
export const multiplayerResults = pgTable("multiplayer_results", {
  id: serial("id").primaryKey(),
  roomId: text("room_id").notNull().references(() => multiplayerRooms.roomId),
  userId: integer("user_id").notNull().references(() => users.id),
  position: integer("position").notNull(), // 1st, 2nd, etc.
  solveTime: integer("solve_time"), // in milliseconds, null if didn't finish
  moves: integer("moves").notNull().default(0),
  completed: boolean("completed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// Achievements/badges system
export const achievements = pgTable("achievements", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().unique(),
  description: text("description").notNull(),
  icon: text("icon"), // Icon identifier
  category: text("category").notNull(), // speed, consistency, milestone, etc.
  condition: text("condition").notNull(), // JSON describing unlock condition
  coinReward: integer("coin_reward").notNull().default(0),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// User achievements (many-to-many)
export const userAchievements = pgTable("user_achievements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  achievementId: integer("achievement_id").notNull().references(() => achievements.id),
  unlockedAt: timestamp("unlocked_at").notNull().defaultNow()
});

// Shop transactions
export const transactions = pgTable("transactions", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull().references(() => users.id),
  type: text("type").notNull(), // "purchase", "reward", "refund"
  itemType: text("item_type"), // "skin", "cube_type", "coins"
  itemId: text("item_id"), // skin/cube type ID
  amount: integer("amount").notNull(), // cost in coins (negative for purchases)
  description: text("description"),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// Daily challenges
export const dailyChallenges = pgTable("daily_challenges", {
  id: serial("id").primaryKey(),
  date: text("date").notNull().unique(), // YYYY-MM-DD format
  scramble: text("scramble").notNull(),
  cubeType: text("cube_type").notNull().default("classic3x3"),
  targetTime: integer("target_time"), // Target time in milliseconds
  coinReward: integer("coin_reward").notNull().default(50),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// Daily challenge attempts
export const challengeAttempts = pgTable("challenge_attempts", {
  id: serial("id").primaryKey(),
  challengeId: integer("challenge_id").notNull().references(() => dailyChallenges.id),
  userId: integer("user_id").notNull().references(() => users.id),
  solveTime: integer("solve_time"), // in milliseconds, null if didn't complete
  moves: integer("moves").notNull(),
  completed: boolean("completed").notNull().default(false),
  rewardClaimed: boolean("reward_claimed").notNull().default(false),
  createdAt: timestamp("created_at").notNull().defaultNow()
});

// Zod schemas for validation
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  coins: true,
  ownedSkins: true,
  ownedTypes: true
});

export const selectUserSchema = createSelectSchema(users);

export const insertGameSessionSchema = createInsertSchema(gameSessions).pick({
  userId: true,
  solveTime: true,
  moves: true,
  cubeType: true,
  scramble: true,
  solution: true,
  completed: true
});

export const insertMultiplayerRoomSchema = createInsertSchema(multiplayerRooms).pick({
  roomId: true,
  name: true,
  hostId: true,
  maxPlayers: true,
  isPrivate: true
});

export const insertTransactionSchema = createInsertSchema(transactions).pick({
  userId: true,
  type: true,
  itemType: true,
  itemId: true,
  amount: true,
  description: true
});

// Type exports
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type GameSession = typeof gameSessions.$inferSelect;
export type InsertGameSession = z.infer<typeof insertGameSessionSchema>;
export type MultiplayerRoom = typeof multiplayerRooms.$inferSelect;
export type InsertMultiplayerRoom = z.infer<typeof insertMultiplayerRoomSchema>;
export type Achievement = typeof achievements.$inferSelect;
export type UserAchievement = typeof userAchievements.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type DailyChallenge = typeof dailyChallenges.$inferSelect;
export type ChallengeAttempt = typeof challengeAttempts.$inferSelect;

// Extended user type with computed fields
export interface UserWithStats extends User {
  rank?: number;
  recentSolves?: GameSession[];
  achievements?: Achievement[];
  currentStreak?: number;
}

// Leaderboard entry type
export interface LeaderboardEntry {
  id: number;
  username: string;
  bestTime: number;
  averageTime: number;
  totalSolves: number;
  rank: number;
}

// Game statistics type
export interface GameStats {
  totalSolves: number;
  bestTime?: number;
  averageTime?: number;
  currentStreak: number;
  longestStreak: number;
  totalPlayTime: number; // in milliseconds
  improvementRate: number; // percentage
}
