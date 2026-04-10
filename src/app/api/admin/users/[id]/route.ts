import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import User from "@/models/User";
import Activity from "@/models/Activity";
import ActivityLog from "@/models/ActivityLog";
import LoginLog from "@/models/LoginLog";
import { getUserFromRequest } from "@/lib/authHelper";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const authUser = getUserFromRequest(req);
    if (!authUser || authUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Prevent self-deletion
    if (authUser.id === id) {
      return NextResponse.json({ error: "Cannot delete your own account" }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(id);
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Cascade delete user data
    const activities = await Activity.find({ userId: id });
    const activityIds = activities.map((a) => a._id);
    await ActivityLog.deleteMany({ activityId: { $in: activityIds } });
    await Activity.deleteMany({ userId: id });
    await LoginLog.deleteMany({ userId: id });
    await User.deleteOne({ _id: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/admin/users/:id error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
