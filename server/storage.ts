import { users, type User, type InsertUser } from "@shared/schema";

// modify the interface with any CRUD methods
// you might need

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  recordGameResult(userId: number, time: number, moves: number): Promise<void>;
  getBestTimesLeaderboard(): Promise<any[]>;
  getAverageTimesLeaderboard(): Promise<any[]>;
  getTotalSolvesLeaderboard(): Promise<any[]>;
  purchaseSkin(userId: number, skinId: string): Promise<{success: boolean, error?: string}>;
  purchaseType(userId: number, typeId: string): Promise<{success: boolean, error?: string}>;
  updateUser(userId: number, updates: any): Promise<void>;
}

export class MemStorage implements IStorage {
  private users: Map<number, User>;
  currentId: number;

  constructor() {
    this.users = new Map();
    this.currentId = 1;
  }

  async getUser(id: number): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = this.currentId++;
    const user: User = { 
      ...insertUser, 
      id,
      coins: insertUser.coins || 1000,
      ownedSkins: insertUser.ownedSkins || '["classic"]',
      ownedTypes: insertUser.ownedTypes || '["classic3x3"]',
      bestTime: null,
      averageTime: null,
      totalSolves: 0,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.users.set(id, user);
    return user;
  }

  async recordGameResult(userId: number, time: number, moves: number): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      user.totalSolves++;
      if (!user.bestTime || time < user.bestTime) {
        user.bestTime = time;
      }
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }

  async getBestTimesLeaderboard(): Promise<any[]> {
    return Array.from(this.users.values())
      .filter(user => user.bestTime)
      .sort((a, b) => (a.bestTime || 0) - (b.bestTime || 0))
      .slice(0, 10)
      .map((user, index) => ({
        id: user.id,
        username: user.username,
        bestTime: user.bestTime,
        averageTime: user.averageTime || user.bestTime,
        totalSolves: user.totalSolves,
        rank: index + 1
      }));
  }

  async getAverageTimesLeaderboard(): Promise<any[]> {
    return Array.from(this.users.values())
      .filter(user => user.averageTime)
      .sort((a, b) => (a.averageTime || 0) - (b.averageTime || 0))
      .slice(0, 10)
      .map((user, index) => ({
        id: user.id,
        username: user.username,
        bestTime: user.bestTime,
        averageTime: user.averageTime,
        totalSolves: user.totalSolves,
        rank: index + 1
      }));
  }

  async getTotalSolvesLeaderboard(): Promise<any[]> {
    return Array.from(this.users.values())
      .sort((a, b) => b.totalSolves - a.totalSolves)
      .slice(0, 10)
      .map((user, index) => ({
        id: user.id,
        username: user.username,
        bestTime: user.bestTime,
        averageTime: user.averageTime,
        totalSolves: user.totalSolves,
        rank: index + 1
      }));
  }

  async purchaseSkin(userId: number, skinId: string): Promise<{success: boolean, error?: string}> {
    // Simple implementation - in real app would check costs, etc.
    const user = this.users.get(userId);
    if (user) {
      const ownedSkins = JSON.parse(user.ownedSkins || '[]');
      if (!ownedSkins.includes(skinId)) {
        ownedSkins.push(skinId);
        user.ownedSkins = JSON.stringify(ownedSkins);
        this.users.set(userId, user);
      }
      return { success: true };
    }
    return { success: false, error: 'User not found' };
  }

  async purchaseType(userId: number, typeId: string): Promise<{success: boolean, error?: string}> {
    // Simple implementation - in real app would check costs, etc.
    const user = this.users.get(userId);
    if (user) {
      const ownedTypes = JSON.parse(user.ownedTypes || '[]');
      if (!ownedTypes.includes(typeId)) {
        ownedTypes.push(typeId);
        user.ownedTypes = JSON.stringify(ownedTypes);
        this.users.set(userId, user);
      }
      return { success: true };
    }
    return { success: false, error: 'User not found' };
  }

  async updateUser(userId: number, updates: any): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      Object.assign(user, updates);
      user.updatedAt = new Date();
      this.users.set(userId, user);
    }
  }
}

export const storage = new MemStorage();
