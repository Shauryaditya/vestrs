import { db } from "@/lib/db";
import { serializeKycCheck } from "@/lib/serializers";
import type { ProviderStatus } from "@/lib/types";

export const kycRepository = {
  async getByUserId(userId: string) {
    const check = await db.kycCheck.findFirst({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return check ? serializeKycCheck(check) : undefined;
  },
  async createOrUpdate(input: {
    existingId?: string;
    userId: string;
    provider: string;
    status: ProviderStatus;
    attempts: number;
    maxAttempts: number;
    lastCheckedAt: string;
    referenceId: string;
  }) {
    const check = input.existingId
      ? await db.kycCheck.update({
          where: { id: input.existingId },
          data: {
            status: input.status,
            attempts: input.attempts,
            maxAttempts: input.maxAttempts,
            lastCheckedAt: new Date(input.lastCheckedAt),
          },
        })
      : await db.kycCheck.create({
          data: {
            userId: input.userId,
            provider: input.provider,
            status: input.status,
            attempts: input.attempts,
            maxAttempts: input.maxAttempts,
            lastCheckedAt: new Date(input.lastCheckedAt),
            referenceId: input.referenceId,
          },
        });

    return serializeKycCheck(check);
  },
};
