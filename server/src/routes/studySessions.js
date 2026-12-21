import { Router } from "express";
import mongoose from "mongoose";
import StudySession from "../models/StudySession.js";
import requireAuth from "../middleware/auth.js";

const router = Router();
router.use(requireAuth);

function sessionInput(body = {}, includeStatus = true) {
  if (!body || typeof body !== "object") body = {};
  const input = {
    subject: typeof body.subject === "string" ? body.subject.trim() : "",
    topic: typeof body.topic === "string" ? body.topic.trim() : "",
    duration: Number(body.duration),
    reminderTime:
      typeof body.reminderTime === "string" ? body.reminderTime : "",
  };
  const date =
    typeof body.studyDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(body.studyDate)
      ? new Date(`${body.studyDate}T00:00:00.000Z`)
      : null;

  if (
    !input.subject ||
    input.subject.length > 100 ||
    !input.topic ||
    input.topic.length > 160 ||
    !date ||
    Number.isNaN(date.getTime()) ||
    date.toISOString().slice(0, 10) !== body.studyDate ||
    !Number.isInteger(input.duration) ||
    input.duration <= 0 ||
    !/^([01]\d|2[0-3]):[0-5]\d$/.test(input.reminderTime)
  ) {
    return null;
  }

  input.studyDate = date;
  if (includeStatus && body.status !== undefined) {
    if (!["Pending", "Completed"].includes(body.status)) return null;
    input.status = body.status;
  }
  return input;
}

router.post("/", async (req, res, next) => {
  try {
    const input = sessionInput(req.body);
    if (!input) {
      return res.status(400).json({ message: "Provide valid subject, topic, date, duration, and reminder time." });
    }
    const session = await StudySession.create({ ...input, user: req.userId });
    return res.status(201).json({ session });
  } catch (error) {
    return next(error);
  }
});

router.get("/", async (req, res, next) => {
  try {
    const sessions = await StudySession.find({ user: req.userId }).sort({
      studyDate: 1,
      reminderTime: 1,
      createdAt: -1,
    });
    return res.json({ sessions });
  } catch (error) {
    return next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid study session ID." });
    }
    const session = await StudySession.findOne({
      _id: req.params.id,
      user: req.userId,
    });
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ session });
  } catch (error) {
    return next(error);
  }
});

router.put("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid study session ID." });
    }
    const input = sessionInput(req.body);
    if (!input) {
      return res.status(400).json({ message: "Provide valid subject, topic, date, duration, and reminder time." });
    }
    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      input,
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ session });
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id/status", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid study session ID." });
    }
    if (!["Pending", "Completed"].includes(req.body?.status)) {
      return res.status(400).json({ message: "Status must be Pending or Completed." });
    }
    const session = await StudySession.findOneAndUpdate(
      { _id: req.params.id, user: req.userId },
      { status: req.body.status },
      { new: true, runValidators: true }
    );
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ session });
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: "Invalid study session ID." });
    }
    const session = await StudySession.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });
    if (!session) return res.status(404).json({ message: "Study session not found." });
    return res.json({ message: "Study session deleted." });
  } catch (error) {
    return next(error);
  }
});

export default router;
