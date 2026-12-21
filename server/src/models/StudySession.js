import mongoose from "mongoose";

const studySessionSchema = new mongoose.Schema(
  {
    subject: { type: String, required: true, trim: true, maxlength: 100 },
    topic: { type: String, required: true, trim: true, maxlength: 160 },
    studyDate: { type: Date, required: true },
    duration: { type: Number, required: true, min: 1 },
    reminderTime: {
      type: String,
      required: true,
      match: /^([01]\d|2[0-3]):[0-5]\d$/,
    },
    status: {
      type: String,
      enum: ["Pending", "Completed"],
      default: "Pending",
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true }
);

studySessionSchema.index({ user: 1, studyDate: 1 });

export default mongoose.model("StudySession", studySessionSchema);
