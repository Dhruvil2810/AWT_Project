import { NextRequest } from "next/server";
import { verifyToken } from "./auth";

export interface AuthUser {
  id: string;
  username: string;
  role: "user" | "admin";
}

/**
 * Extracts and verifies the JWT from the request cookie.
 * Returns null if no valid token is found.
 */
export function getUserFromRequest(req: NextRequest): AuthUser | null {
  const token = req.cookies.get("token")?.value;
  if (!token) return null;
  try {
    const payload = verifyToken(token) as any;
    return {
      id: payload.id,
      username: payload.username,
      role: payload.role,
    };
  } catch {
    return null;
  }
}
