/**
 * POST /api/logs  – Create or update an activity log
 * GET  /api/logs  – Fetch logs for a given week (query param: weekStart=YYYY-MM-DD)
 */
import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import ActivityLog from "@/models/ActivityLog";
import Activity from "@/models/Activity";
import { getUserFromRequest } from "@/lib/authHelper";
import { z } from "zod";

const LogBodySchema = z
  .object({
    activityId: z.string().min(1),
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "date must be YYYY-MM-DD"),
    startTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
    endTime: z.string().regex(/^\d{2}:\d{2}$/).nullable().optional(),
    duration: z.number().int().min(0).nullable().optional(),
    checked: z.boolean().nullable().optional(),
  })
  .superRefine((value, ctx) => {
    const isCheckbox = value.checked !== undefined && value.checked !== null;
    if (!isCheckbox) {
      if (value.startTime == null || value.endTime == null || value.duration == null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Duration logs require startTime, endTime, and duration",
        });
      }
    }
  });

// ---------- GET: fetch logs for a week ----------
export async function GET(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    const weekStart = req.nextUrl.searchParams.get("weekStart");
    if (!weekStart) {
      return NextResponse.json({ error: "weekStart query param required (YYYY-MM-DD)" }, { status: 400 });
    }

    // Build UTC week range from the weekStart string
    const start = new Date(weekStart + "T00:00:00.000Z");
    const end = new Date(start);
    end.setUTCDate(end.getUTCDate() + 6);
    end.setUTCHours(23, 59, 59, 999);

    await connectDB();
    const logs = await ActivityLog.find({
      userId: user.id,
      date: { $gte: start, $lte: end },
    })
      .populate("activityId", "name type color")
      .sort({ date: 1 })
      .lean();

    return NextResponse.json(
      logs.map((l: any) => {
        const act = l.activityId;
        return {
          id: l._id.toString(),
          activityId: act?._id?.toString() ?? l.activityId?.toString() ?? "",
          activityName: act?.name ?? null,
          date: l.date,
          checked: l.checked ?? null,
          startTime: l.startTime ?? null,
          endTime: l.endTime ?? null,
          duration: l.duration ?? null,
          activity: act?._id
            ? { id: act._id.toString(), name: act.name, type: act.type, color: act.color }
            : null,
        };
      })
    );
  } catch (error) {
    console.error("GET /api/logs error:", error);
    return NextResponse.json({ error: "Failed to fetch logs" }, { status: 500 });
  }
}

// ---------- POST: create or upsert a log entry ----------
export async function POST(req: NextRequest) {
  try {
    const user = getUserFromRequest(req);
    if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

    await connectDB();
    const parsed = LogBodySchema.safeParse(await req.json());
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid request";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    const { activityId, date, startTime, endTime, duration, checked } = parsed.data;

    const activity = await Activity.findOne({ _id: activityId, userId: user.id }).lean();
    if (!activity) {
      return NextResponse.json({ error: "Activity not found" }, { status: 404 });
    }

    // Store at UTC midnight so serialised dates always start with YYYY-MM-DD
    const dateObj = new Date(date + "T00:00:00.000Z");
    if (Number.isNaN(dateObj.getTime())) {
      return NextResponse.json({ error: "Invalid date" }, { status: 400 });
    }

    if (checked !== undefined && checked !== null) {
      // Checkbox upsert: one entry per (user, activity, day)
      const created = await ActivityLog.findOneAndUpdate(
        { userId: user.id, activityId, date: dateObj },
        {
          $set: {
            userId: user.id,
            activityId,
            date: dateObj,
            checked,
            startTime: null,
            endTime: null,
            duration: null,
          },
        },
        { new: true, upsert: true, setDefaultsOnInsert: true }
      );

      return NextResponse.json(
        { id: created._id.toString(), activityId: created.activityId.toString(), date: created.date, checked: created.checked },
        { status: 200 }
      );
    }

    // Duration entry: update existing (user + activity + date) or create one.
    const existingLog = await ActivityLog.findOne({ userId: user.id, activityId, date: dateObj });
    let log = existingLog;

    if (existingLog) {
      existingLog.startTime = startTime;
      existingLog.endTime = endTime;
      existingLog.duration = duration;
      existingLog.checked = null;
      await existingLog.save();
    } else {
      log = await ActivityLog.create({
        userId: user.id,
        activityId,
        date: dateObj,
        startTime,
        endTime,
        duration,
        checked: null,
      });
    }

    return NextResponse.json(
      {
        id: log._id.toString(),
        activityId: log.activityId.toString(),
        date: log.date,
        startTime: log.startTime,
        endTime: log.endTime,
        duration: log.duration,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/logs error:", error);
    return NextResponse.json({ error: "Failed to save log" }, { status: 500 });
  }
}
