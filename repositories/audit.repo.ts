import { db } from "@/lib/db";
import { serializeAuditLog } from "@/lib/serializers";
import type { AuditAction, ProviderStatus } from "@/lib/types";

export const auditRepository = {
  async getByUserId(userId: string) {
    const logs = await db.auditLog.findMany({
      where: { userId },
      orderBy: { timestamp: "desc" },
    });

    return logs.map(serializeAuditLog);
  },
  async create(input: {
    userId: string;
    action: AuditAction;
    status: ProviderStatus | "created";
    details: string;
  }) {
    const log = await db.auditLog.create({
      data: {
        userId: input.userId,
        action: input.action,
        status: input.status,
        details: input.details,
      },
    });

    return serializeAuditLog(log);
  },
};
