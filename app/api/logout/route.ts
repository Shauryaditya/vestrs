import { NextResponse } from "next/server";
import { ACTIVE_USER_COOKIE } from "@/lib/constants";

export async function POST() {
  const response = NextResponse.json({
    ok: true,
    message: "Logged out successfully.",
  });

  response.cookies.set(ACTIVE_USER_COOKIE, "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    expires: new Date(0),
  });

  return response;
}
