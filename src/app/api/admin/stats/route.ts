import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Activity from "@/models/Activity";
import ActivityLog from "@/models/ActivityLog";
import { getUserFromRequest } from "@/lib/authHelper";

export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    await connectDB();
    const [totalUsers, totalActivities, totalLogs] = await Promise.all([
      User.countDocuments(),
      Activity.countDocuments(),
      ActivityLog.countDocuments(),
    ]);

    return NextResponse.json({ totalUsers, totalActivities, totalLogs });
  } catch (error) {
    console.error("GET /api/admin/stats error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
