import { NextResponse } from "next/server";
import { investmentService } from "@/services/investment.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      bankAccountId?: string;
      amount?: number;
    };

    if (!body.userId || !body.bankAccountId || body.amount === undefined) {
      return NextResponse.json(
        {
          ok: false,
          message: "userId, bankAccountId, and amount are required.",
        },
        { status: 400 },
      );
    }

    const response = await investmentService.create({
      userId: body.userId,
      bankAccountId: body.bankAccountId,
      amount: Number(body.amount),
    });

    return NextResponse.json(response, {
      status: response.ok ? 200 : 400,
    });
  } catch (error) {
    console.error("Investment route failed", error);

    return NextResponse.json(
      { ok: false, message: "Investment request failed on the server." },
      { status: 500 },
    );
  }
}
