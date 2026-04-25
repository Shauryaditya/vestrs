import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { ACTIVE_USER_COOKIE } from "@/lib/constants";
import { flowService } from "@/services/flow.service";

export async function GET() {
  const cookieStore = await cookies();
  const activeUserId = cookieStore.get(ACTIVE_USER_COOKIE)?.value;
  const summary = await flowService.getSummary(activeUserId);
  return NextResponse.json(summary);
}
