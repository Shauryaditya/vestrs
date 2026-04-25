import { NextResponse } from "next/server";
import { bankService } from "@/services/bank.service";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as {
      userId?: string;
      bankName: string;
      accountHolderName: string;
      accountNumber: string;
      routingNumber: string;
      availableBalance: number;
      currency: string;
    };

    if (!body.userId) {
      return NextResponse.json(
        { ok: false, message: "userId is required." },
        { status: 400 },
      );
    }

    const response = await bankService.link(body.userId, {
      bankName: body.bankName,
      accountHolderName: body.accountHolderName,
      accountNumber: body.accountNumber,
      routingNumber: body.routingNumber,
      availableBalance: Number(body.availableBalance),
      currency: body.currency,
    });

    return NextResponse.json(response, {
      status: response.ok ? 200 : 400,
    });
  } catch (error) {
    console.error("Bank link route failed", error);

    return NextResponse.json(
      { ok: false, message: "Bank linking failed on the server." },
      { status: 500 },
    );
  }
}
