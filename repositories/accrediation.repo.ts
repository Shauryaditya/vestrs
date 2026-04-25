import { db } from "@/lib/db";
import { serializeAccreditationCheck } from "@/lib/serializers";
import type { ProviderStatus } from "@/lib/types";

export const accreditationRepository = {
  async getByUserId(userId: string) {
    const check = await db.accreditationCheck.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return check ? serializeAccreditationCheck(check) : undefined;
  },
  async createOrUpdate(input: {
    existingId?: string;
    userId: string;
    provider: string;
    status: ProviderStatus;
    attempts: number;
    maxAttempts: number;
    eta: string;
    lastCheckedAt: string;
    referenceId: string;
  }) {
    const check = input.existingId
      ? await db.accreditationCheck.update({
          where: { id: input.existingId },
          data: {
            status: input.status,
            attempts: input.attempts,
            maxAttempts: input.maxAttempts,
            eta: input.eta,
            lastCheckedAt: new Date(input.lastCheckedAt),
          },
        })
      : await db.accreditationCheck.create({
          data: {
            userId: input.userId,
            provider: input.provider,
            status: input.status,
            attempts: input.attempts,
            maxAttempts: input.maxAttempts,
            eta: input.eta,
            lastCheckedAt: new Date(input.lastCheckedAt),
            referenceId: input.referenceId,
          },
        });

    return serializeAccreditationCheck(check);
  },
};
