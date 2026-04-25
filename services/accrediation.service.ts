import {
  ACCREDITATION_PROVIDER,
  MAX_ACCREDITATION_ATTEMPTS,
} from "@/lib/constants";
import type {
  AccreditationCheck,
  ProviderStatus,
  ServiceResponse,
} from "@/lib/types";
import { accreditationRepository } from "@/repositories/accrediation.repo";
import { userRepository } from "@/repositories/user.repo";
import { auditService } from "@/services/audit.service";
import { generateId } from "@/utils/generateId";

function getMockStatus(): ProviderStatus {
  const random = Math.random();

  if (random < 0.35) {
    return "success";
  }

  if (random < 0.75) {
    return "pending";
  }

  return "failure";
}

export const accreditationService = {
  async submit(userId: string): Promise<ServiceResponse<AccreditationCheck>> {
    const user = await userRepository.getById(userId);
    if (!user) {
      return { ok: false, message: "Create a user before accreditation." };
    }

    const existing = await accreditationRepository.getByUserId(userId);
    if (existing && existing.attempts >= existing.maxAttempts) {
      return {
        ok: false,
        message:
          "Accreditation retry limit reached. Manual compliance review required.",
        data: existing,
      };
    }

    const attempts = (existing?.attempts ?? 0) + 1;
    const status = getMockStatus();
    const check = await accreditationRepository.createOrUpdate({
      existingId: existing?.id,
      userId,
      provider: ACCREDITATION_PROVIDER,
      status,
      attempts,
      maxAttempts: MAX_ACCREDITATION_ATTEMPTS,
      eta: "12-48 hours",
      lastCheckedAt: new Date().toISOString(),
      referenceId: existing?.referenceId ?? generateId("accredref"),
    });

    await auditService.log({
      userId,
      action: "accreditation.submitted",
      status,
      details: `${ACCREDITATION_PROVIDER} attempt ${attempts}/${MAX_ACCREDITATION_ATTEMPTS}`,
    });

    return {
      ok: status !== "failure" || attempts < MAX_ACCREDITATION_ATTEMPTS,
      message:
        status === "success"
          ? "Investor accreditation approved."
          : status === "pending"
            ? "Accreditation is pending third-party review with a 12-48 hour ETA."
            : attempts >= MAX_ACCREDITATION_ATTEMPTS
              ? "Accreditation failed and retries are exhausted."
              : "Accreditation failed. Retry is available.",
      data: check,
    };
  },
};
