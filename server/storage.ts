import {
  type User, type InsertUser,
  type Activity, type InsertActivity,
  type Measurement, type InsertMeasurement,
  users, activityEntries, bodyMeasurements
} from "@shared/schema";
import { db } from "./db";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  getUser(id: number): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined>;

  getActivities(userId: number, date: string): Promise<Activity[]>;
  createActivity(entry: InsertActivity): Promise<Activity>;
  deleteActivity(id: number): Promise<void>;

  getMeasurements(userId: number, limit?: number): Promise<Measurement[]>;
  createMeasurement(entry: InsertMeasurement): Promise<Measurement>;
  getLatestMeasurement(userId: number): Promise<Measurement | undefined>;
}

export class DatabaseStorage implements IStorage {
  async getUser(id: number): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async createUser(user: InsertUser): Promise<User> {
    const [created] = await db.insert(users).values(user).returning();
    return created;
  }

  async updateUser(id: number, data: Partial<InsertUser>): Promise<User | undefined> {
    const [updated] = await db.update(users).set(data).where(eq(users.id, id)).returning();
    return updated;
  }

  async getActivities(userId: number, date: string): Promise<Activity[]> {
    return db.select().from(activityEntries)
      .where(and(eq(activityEntries.userId, userId), eq(activityEntries.date, date)))
      .orderBy(activityEntries.time);
  }

  async createActivity(entry: InsertActivity): Promise<Activity> {
    const [created] = await db.insert(activityEntries).values(entry).returning();
    return created;
  }

  async deleteActivity(id: number): Promise<void> {
    await db.delete(activityEntries).where(eq(activityEntries.id, id));
  }

  async getMeasurements(userId: number, limit = 30): Promise<Measurement[]> {
    return db.select().from(bodyMeasurements)
      .where(eq(bodyMeasurements.userId, userId))
      .orderBy(desc(bodyMeasurements.date))
      .limit(limit);
  }

  async createMeasurement(entry: InsertMeasurement): Promise<Measurement> {
    const [created] = await db.insert(bodyMeasurements).values(entry).returning();
    return created;
  }

  async getLatestMeasurement(userId: number): Promise<Measurement | undefined> {
    const [latest] = await db.select().from(bodyMeasurements)
      .where(eq(bodyMeasurements.userId, userId))
      .orderBy(desc(bodyMeasurements.date))
      .limit(1);
    return latest;
  }
}

export const storage = new DatabaseStorage();
