import mongoose from "mongoose";

const ActivityLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  activityId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Activity",
    required: true,
  },
  date: {
    type: Date,
    required: true,
  },
  startTime: {
    type: String,
    default: null,
  },
  endTime: {
    type: String,
    default: null,
  },
  duration: {
    type: Number,
    default: null,
  },
  checked: {
    type: Boolean,
    default: null,
  }
});

// Keep a single log per user/activity/day and update it when resubmitted.
ActivityLogSchema.index({ userId: 1, activityId: 1, date: 1 }, { unique: true });

export default mongoose.models.ActivityLog || mongoose.model("ActivityLog", ActivityLogSchema);