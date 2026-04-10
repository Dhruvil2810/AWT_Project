import mongoose from "mongoose";

const LoginLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User"
  },
  loginTime: {
    type: Date,
    default: Date.now
  },
  ipAddress: {
    type: String
  },
  device: {
    type: String
  }
});

export default mongoose.models.LoginLog || mongoose.model("LoginLog", LoginLogSchema);