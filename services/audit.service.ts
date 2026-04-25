import type { AuditAction, ProviderStatus } from "@/lib/types";
import { auditRepository } from "@/repositories/audit.repo";

export const auditService = {
  async log(input: {
    userId: string;
    action: AuditAction;
    status: ProviderStatus | "created";
    details: string;
  }) {
    return auditRepository.create(input);
  },
  async listByUser(userId: string) {
    return auditRepository.getByUserId(userId);
  },
};
