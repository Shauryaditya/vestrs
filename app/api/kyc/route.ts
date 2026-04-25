import { NextResponse } from "next/server";
import { kycService } from "@/services/kyc.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { userId?: string };

    if (!body.userId) {
      return NextResponse.json(
        { ok: false, message: "userId is required." },
        { status: 400 },
      );
    }

    const response = await kycService.submit(body.userId);
    return NextResponse.json(response, {
      status: response.ok ? 200 : 400,
    });
  } catch (error) {
    console.error("KYC route failed", error);

    return NextResponse.json(
      { ok: false, message: "KYC request failed on the server." },
      { status: 500 },
    );
  }
}
