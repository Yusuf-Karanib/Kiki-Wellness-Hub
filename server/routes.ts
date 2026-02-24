import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertActivitySchema, insertMeasurementSchema } from "@shared/schema";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  // --- User ---
  app.get("/api/user", async (_req, res) => {
    let user = await storage.getUser(1);
    if (!user) {
      user = await storage.createUser({ name: "Alex Johnson", email: "alex.johnson@example.com", dailyCalorieGoal: 1900 });
    }
    res.json(user);
  });

  app.patch("/api/user", async (req, res) => {
    const updated = await storage.updateUser(1, req.body);
    if (!updated) return res.status(404).json({ message: "User not found" });
    res.json(updated);
  });

  // --- Activities ---
  app.get("/api/activities/:date", async (req, res) => {
    const activities = await storage.getActivities(1, req.params.date);
    res.json(activities);
  });

  app.post("/api/activities", async (req, res) => {
    const parsed = insertActivitySchema.safeParse({ ...req.body, userId: 1 });
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const activity = await storage.createActivity(parsed.data);
    res.status(201).json(activity);
  });

  app.delete("/api/activities/:id", async (req, res) => {
    await storage.deleteActivity(Number(req.params.id));
    res.status(204).send();
  });

  // --- Measurements ---
  app.get("/api/measurements", async (_req, res) => {
    const measurements = await storage.getMeasurements(1);
    res.json(measurements);
  });

  app.get("/api/measurements/latest", async (_req, res) => {
    const latest = await storage.getLatestMeasurement(1);
    res.json(latest || null);
  });

  app.post("/api/measurements", async (req, res) => {
    const parsed = insertMeasurementSchema.safeParse({ ...req.body, userId: 1 });
    if (!parsed.success) return res.status(400).json({ message: parsed.error.message });
    const measurement = await storage.createMeasurement(parsed.data);
    res.status(201).json(measurement);
  });

  // --- Daily summary (computed) ---
  app.get("/api/summary/:date", async (req, res) => {
    const activities = await storage.getActivities(1, req.params.date);
    const user = await storage.getUser(1);
    const goal = user?.dailyCalorieGoal || 1900;

    let caloriesConsumed = 0;
    let caloriesBurned = 0;
    let exerciseMinutes = 0;

    for (const a of activities) {
      if (a.type === "food") caloriesConsumed += a.calories || 0;
      if (a.type === "exercise") {
        caloriesBurned += a.calories || 0;
        exerciseMinutes += 30; // default estimate
      }
    }

    res.json({
      date: req.params.date,
      caloriesConsumed,
      caloriesBurned,
      caloriesRemaining: goal - caloriesConsumed + caloriesBurned,
      exerciseMinutes,
      goal,
      entryCount: activities.length,
    });
  });

  return httpServer;
}
