import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { connectDB } from "@/lib/mongodb";
import { getUserFromRequest } from "@/lib/authHelper";
import { comparePassword, hashPassword } from "@/lib/hash";
import User from "@/models/User";

const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Current password is required"),
  newPassword: z.string().min(6, "New password must be at least 6 characters"),
});

export async function POST(req: NextRequest) {
  try {
    const authUser = getUserFromRequest(req);
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    if (authUser.role !== "admin") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const parsed = ChangePasswordSchema.safeParse(await req.json());
    if (!parsed.success) {
      const message = parsed.error.issues[0]?.message ?? "Invalid request";
      return NextResponse.json({ error: message }, { status: 400 });
    }

    await connectDB();
    const user = await User.findById(authUser.id);
    if (!user) {
      return NextResponse.json({ error: "Admin account not found" }, { status: 404 });
    }

    const isCurrentPasswordValid = await comparePassword(parsed.data.currentPassword, user.password_hash);
    if (!isCurrentPasswordValid) {
      return NextResponse.json({ error: "Current password is incorrect" }, { status: 400 });
    }

    user.password_hash = await hashPassword(parsed.data.newPassword);
    await user.save();

    return NextResponse.json({ message: "Admin password updated successfully" });
  } catch (error) {
    console.error("POST /api/admin/change-password error:", error);
    return NextResponse.json({ error: "Failed to change admin password" }, { status: 500 });
  }
}
