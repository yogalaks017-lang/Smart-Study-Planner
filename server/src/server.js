import "dotenv/config";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import authRoutes from "./routes/auth.js";
import studySessionRoutes from "./routes/studySessions.js";
import dashboardRoutes from "./routes/dashboard.js";

const requiredEnvironment = ["MONGODB_URI", "JWT_SECRET", "CLIENT_URL"];
const missingEnvironment = requiredEnvironment.filter(
  (key) => !process.env[key]
);
if (missingEnvironment.length) {
  throw new Error(`Missing required environment variables: ${missingEnvironment.join(", ")}`);
}

const app = express();
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json({ limit: "20kb" }));
app.use((req, _res, next) => {
  if (!req.body || typeof req.body !== "object" || Array.isArray(req.body)) {
    req.body = {};
  }
  next();
});

app.get("/api/health", (_req, res) => res.json({ status: "ok" }));
app.use("/api/auth", authRoutes);
app.use("/api/study-sessions", studySessionRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use((_req, res) => res.status(404).json({ message: "Route not found." }));
app.use((error, _req, res, _next) => {
  console.error(error);
  if (error.name === "ValidationError" || error.name === "CastError") {
    return res.status(400).json({ message: "The submitted data is invalid." });
  }
  return res.status(500).json({ message: "An unexpected server error occurred." });
});

const port = Number(process.env.PORT) || 5000;
await mongoose.connect(process.env.MONGODB_URI);
app.listen(port, () => console.log(`Study Planner API listening on port ${port}`));
