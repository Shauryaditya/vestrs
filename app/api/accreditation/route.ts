import { NextResponse } from "next/server";
import { accreditationService } from "@/services/accrediation.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { userId?: string };

    if (!body.userId) {
      return NextResponse.json(
        { ok: false, message: "userId is required." },
        { status: 400 },
      );
    }

    const response = await accreditationService.submit(body.userId);
    return NextResponse.json(response, {
      status: response.ok ? 200 : 400,
    });
  } catch (error) {
    console.error("Accreditation route failed", error);

    return NextResponse.json(
      {
        ok: false,
        message: "Accreditation request failed on the server.",
      },
      { status: 500 },
    );
  }
}
