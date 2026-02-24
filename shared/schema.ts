import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, real, timestamp, serial } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: text("name").notNull().default("Alex Johnson"),
  email: text("email").notNull().default("alex.johnson@example.com"),
  dailyCalorieGoal: integer("daily_calorie_goal").notNull().default(1900),
});

export const insertUserSchema = createInsertSchema(users).omit({ id: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const activityEntries = pgTable("activity_entries", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  type: text("type").notNull(), // "food" | "exercise" | "water"
  title: text("title").notNull(),
  description: text("description"),
  calories: integer("calories").default(0),
  time: text("time").notNull(),
  date: text("date").notNull(), // YYYY-MM-DD
});

export const insertActivitySchema = createInsertSchema(activityEntries).omit({ id: true });
export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activityEntries.$inferSelect;

export const bodyMeasurements = pgTable("body_measurements", {
  id: serial("id").primaryKey(),
  userId: integer("user_id").notNull(),
  weight: real("weight").notNull(),
  bodyFat: real("body_fat"),
  date: text("date").notNull(), // YYYY-MM-DD
});

export const insertMeasurementSchema = createInsertSchema(bodyMeasurements).omit({ id: true });
export type InsertMeasurement = z.infer<typeof insertMeasurementSchema>;
export type Measurement = typeof bodyMeasurements.$inferSelect;
