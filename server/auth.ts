import { Request, Response, NextFunction } from "express";

export interface AuthenticatedUser {
  id: number;
  username: string;
  coins: number;
  bestTime: number | null;
  averageTime: number | null;
  totalSolves: number;
  ownedSkins: string;
  ownedTypes: string;
  createdAt: Date;
  updatedAt: Date;
}

declare global {
  namespace Express {
    interface User extends AuthenticatedUser {}
  }
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }
  next();
}

export function optionalAuth(req: Request, res: Response, next: NextFunction) {
  // Middleware that allows both authenticated and unauthenticated requests
  next();
}

export function requireAdmin(req: Request, res: Response, next: NextFunction) {
  if (!req.isAuthenticated() || !req.user) {
    return res.status(401).json({ message: "Authentication required" });
  }

  // For now, check if user is admin by username or ID
  // In a real app, you'd have an admin role in the database
  const user = req.user as AuthenticatedUser;
  if (user.username !== "admin" && user.id !== 1) {
    return res.status(403).json({ message: "Admin access required" });
  }

  next();
}

export function isAuthenticated(req: Request): boolean {
  return req.isAuthenticated() && !!req.user;
}

export function getCurrentUser(req: Request): AuthenticatedUser | null {
  if (!isAuthenticated(req)) {
    return null;
  }
  return req.user as AuthenticatedUser;
}

export function getUserId(req: Request): number | null {
  const user = getCurrentUser(req);
  return user ? user.id : null;
}

// Rate limiting for authentication endpoints
export const authRateLimit = {
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // limit each IP to 5 requests per windowMs
  message: "Too many authentication attempts, please try again later"
};

// CSRF protection for forms (if needed)
export function csrfProtection(req: Request, res: Response, next: NextFunction) {
  // In production, implement proper CSRF protection
  // For now, just continue
  next();
}

// Sanitize user data before sending to client
export function sanitizeUser(user: any): Partial<AuthenticatedUser> {
  if (!user) return {};
  
  const { password, ...sanitized } = user;
  return sanitized;
}

// Helper to check if user owns a specific item
export function userOwnsItem(user: AuthenticatedUser, itemType: 'skin' | 'type', itemId: string): boolean {
  try {
    const ownedItems = itemType === 'skin' 
      ? JSON.parse(user.ownedSkins || '[]')
      : JSON.parse(user.ownedTypes || '[]');
    
    return ownedItems.includes(itemId);
  } catch (error) {
    console.error(`Error checking owned ${itemType}s:`, error);
    return false;
  }
}

// Helper to add item to user's owned items
export function addOwnedItem(user: AuthenticatedUser, itemType: 'skin' | 'type', itemId: string): string {
  try {
    const currentField = itemType === 'skin' ? user.ownedSkins : user.ownedTypes;
    const ownedItems = JSON.parse(currentField || '[]');
    
    if (!ownedItems.includes(itemId)) {
      ownedItems.push(itemId);
    }
    
    return JSON.stringify(ownedItems);
  } catch (error) {
    console.error(`Error adding owned ${itemType}:`, error);
    return itemType === 'skin' ? user.ownedSkins : user.ownedTypes;
  }
}
