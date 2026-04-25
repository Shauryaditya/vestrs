import type { FlowSummary } from "@/lib/types";
import { accreditationRepository } from "@/repositories/accrediation.repo";
import { auditRepository } from "@/repositories/audit.repo";
import { bankRepository } from "@/repositories/bank.repo";
import { kycRepository } from "@/repositories/kyc.repo";
import { transactionRepository } from "@/repositories/transaction.repo";
import { userRepository } from "@/repositories/user.repo";

export const flowService = {
  async getSummary(userId?: string): Promise<FlowSummary> {
    const currentUser = userId
      ? await userRepository.getById(userId)
      : null;

    if (!currentUser) {
      return {
        currentUser: null,
        kycCheck: null,
        accreditationCheck: null,
        bankAccounts: [],
        transactions: [],
        auditLogs: [],
      };
    }

    const [kycCheck, accreditationCheck, bankAccounts, transactions, auditLogs] =
      await Promise.all([
        kycRepository.getByUserId(currentUser.id),
        accreditationRepository.getByUserId(currentUser.id),
        bankRepository.getByUserId(currentUser.id),
        transactionRepository.getByUserId(currentUser.id),
        auditRepository.getByUserId(currentUser.id),
      ]);

    return {
      currentUser,
      kycCheck: kycCheck ?? null,
      accreditationCheck: accreditationCheck ?? null,
      bankAccounts,
      transactions,
      auditLogs,
    };
  },
};
