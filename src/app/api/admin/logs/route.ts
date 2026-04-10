import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import LoginLog from "@/models/LoginLog";
import { getUserFromRequest } from "@/lib/authHelper";

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const logs = await LoginLog.find()
      .populate("userId", "username email")
      .sort({ loginTime: -1 })
      .limit(200)
      .lean();

    return NextResponse.json(
      logs.map((l: any) => ({
        id: l._id.toString(),
        loginTime: l.loginTime,
        ipAddress: l.ipAddress,
        device: l.device,
        user: l.userId
          ? { id: l.userId._id.toString(), username: l.userId.username, email: l.userId.email }
          : null,
      }))
    );
  } catch (error) {
    console.error("GET /api/admin/logs error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
