/**
 * POST /api/activities – Create a new activity for the authenticated user
 * GET  /api/activities – List all activities for the authenticated user
 */
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Activity from "@/models/Activity";
import { getUserFromRequest } from "@/lib/authHelper";

//GET: fetch all activities for the user
export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const activities = await Activity.find({ userId: user.id }).sort({ name: 1 }).lean();
    return NextResponse.json(
      activities.map((a: any) => ({
        id: a._id.toString(),
        name: a.name,
        type: a.type,
        color: a.color,
        userId: a.userId.toString(),
        createdAt: a.createdAt,
      }))
    );
  } catch (error) {
    console.error("GET /api/activities error:", error);
    return NextResponse.json({ error: "Failed to fetch activities" }, { status: 500 });
  }
}

//POST: create a new activity 
export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const body = await req.json();
    const { name, type, color } = body as { name: string; type: string; color: string };

    if (!name || !type || !color) {
      return NextResponse.json({ error: "name, type, and color are required" }, { status: 400 });
    }
    if (type !== "duration" && type !== "checkbox") {
      return NextResponse.json({ error: 'type must be "duration" or "checkbox"' }, { status: 400 });
    }

    const activity = await Activity.create({ name, type, color, userId: user.id });
    return NextResponse.json(
      {
        id: activity._id.toString(),
        name: activity.name,
        type: activity.type,
        color: activity.color,
        userId: activity.userId.toString(),
        createdAt: activity.createdAt,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/activities error:", error);
    return NextResponse.json({ error: "Failed to create activity" }, { status: 500 });
  }
}
