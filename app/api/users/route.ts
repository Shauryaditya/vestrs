import { NextResponse } from "next/server";
import { ACTIVE_USER_COOKIE } from "@/lib/constants";
import { userService } from "@/services/user.service";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const response = await userService.create(body);

    const nextResponse = NextResponse.json(response, {
      status: response.ok ? 201 : 400,
    });

    if (response.ok && response.data) {
      nextResponse.cookies.set(ACTIVE_USER_COOKIE, response.data.id, {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
      });
    }

    return nextResponse;
  } catch (error) {
    console.error("User route failed", error);

    return NextResponse.json(
      { ok: false, message: "User creation failed on the server." },
      { status: 500 },
    );
  }
}
