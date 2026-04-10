/**
 * DELETE /api/activities/:id – Delete an activity and its logs
 */
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Activity from "@/models/Activity";
import ActivityLog from "@/models/ActivityLog";
import { getUserFromRequest } from "@/lib/authHelper";

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();

    // Ensure the activity belongs to the requesting user
    const activity = await Activity.findOne({ _id: id, userId: user.id });
    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    // Cascade delete associated logs
    await ActivityLog.deleteMany({ activityId: id });
    await Activity.deleteOne({ _id: id });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/activities/:id error:", error);
    return NextResponse.json({ error: "Failed to delete activity" }, { status: 500 });
  }
}
