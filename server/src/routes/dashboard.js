import { Router } from "express";
import StudySession from "../models/StudySession.js";
import requireAuth from "../middleware/auth.js";

const router = Router();

function localDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

router.get("/", requireAuth, async (req, res, next) => {
  try {
    const sessions = await StudySession.find({ user: req.userId }).sort({
      studyDate: 1,
      reminderTime: 1,
    });
    const now = new Date();
    const today = localDateKey(now);
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(
      now.getMinutes()
    ).padStart(2, "0")}`;
    const ownDateKey = (session) =>
      new Date(session.studyDate).toISOString().slice(0, 10);
    const todaysSessions = sessions.filter((session) => ownDateKey(session) === today);

    return res.json({
      today: todaysSessions,
      dueNow: todaysSessions.filter(
        (session) =>
          session.status === "Pending" && session.reminderTime <= currentTime
      ),
      overdue: sessions.filter(
        (session) => session.status === "Pending" && ownDateKey(session) < today
      ),
      completedToday: todaysSessions.filter(
        (session) => session.status === "Completed"
      ),
      todayTotalSessions: todaysSessions.length,
      todayCompletedSessions: todaysSessions.filter(
        (session) => session.status === "Completed"
      ).length,
      todayCompletedMinutes: todaysSessions.reduce(
        (total, session) =>
          session.status === "Completed" ? total + session.duration : total,
        0
      ),
      totalSessions: sessions.length,
      completedSessions: sessions.filter(
        (session) => session.status === "Completed"
      ).length,
      completedMinutes: sessions.reduce(
        (total, session) =>
          session.status === "Completed" ? total + session.duration : total,
        0
      ),
    });
  } catch (error) {
    return next(error);
  }
});

export default router;
