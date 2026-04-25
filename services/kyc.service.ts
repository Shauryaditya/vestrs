import { KYC_PROVIDER, MAX_KYC_ATTEMPTS } from "@/lib/constants";
import type { KycCheck, ProviderStatus, ServiceResponse } from "@/lib/types";
import { kycRepository } from "@/repositories/kyc.repo";
import { userRepository } from "@/repositories/user.repo";
import { auditService } from "@/services/audit.service";
import { generateId } from "@/utils/generateId";
import { validateKycEligibility } from "@/validators/kyc.validator";

function getMockStatus(): ProviderStatus {
  const random = Math.random();

  if (random < 0.5) {
    return "success";
  }

  if (random < 0.75) {
    return "pending";
  }

  return "failure";
}

export const kycService = {
  async submit(userId: string): Promise<ServiceResponse<KycCheck>> {
    const user = await userRepository.getById(userId);
    const validationError = validateKycEligibility(user);
    if (validationError) {
      return { ok: false, message: validationError };
    }

    const existing = await kycRepository.getByUserId(userId);
    if (existing && existing.attempts >= existing.maxAttempts) {
      return {
        ok: false,
        message: "KYC retry limit reached. Please contact operations.",
        data: existing,
      };
    }

    const attempts = (existing?.attempts ?? 0) + 1;
    const status = getMockStatus();
    const check = await kycRepository.createOrUpdate({
      existingId: existing?.id,
      userId,
      provider: KYC_PROVIDER,
      status,
      attempts,
      maxAttempts: MAX_KYC_ATTEMPTS,
      lastCheckedAt: new Date().toISOString(),
      referenceId: existing?.referenceId ?? generateId("kycref"),
    });

    await auditService.log({
      userId,
      action: "kyc.submitted",
      status,
      details: `${KYC_PROVIDER} attempt ${attempts}/${MAX_KYC_ATTEMPTS}`,
    });

    return {
      ok: status !== "failure" || attempts < MAX_KYC_ATTEMPTS,
      message:
        status === "success"
          ? "KYC completed successfully."
          : status === "pending"
            ? "KYC is pending manual review. You can retry to simulate a follow-up."
            : attempts >= MAX_KYC_ATTEMPTS
              ? "KYC failed and retries are exhausted."
              : "KYC failed. Retry is available.",
      data: check,
    };
  },
};
