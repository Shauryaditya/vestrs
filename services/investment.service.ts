import { ESCROW_ACCOUNT_NAME, ESCROW_CURRENCY } from "@/lib/constants";
import type {
  CreateInvestmentInput,
  InvestmentTransaction,
  ServiceResponse,
} from "@/lib/types";
import { accreditationRepository } from "@/repositories/accrediation.repo";
import { bankRepository } from "@/repositories/bank.repo";
import { kycRepository } from "@/repositories/kyc.repo";
import { transactionRepository } from "@/repositories/transaction.repo";
import { auditService } from "@/services/audit.service";
import { generateId } from "@/utils/generateId";
import { validateInvestmentAmount } from "@/validators/investment.validator";

export const investmentService = {
  async create(
    input: CreateInvestmentInput,
  ): Promise<ServiceResponse<InvestmentTransaction>> {
    const amountError = validateInvestmentAmount(input.amount);
    if (amountError) {
      return { ok: false, message: amountError };
    }

    const kyc = await kycRepository.getByUserId(input.userId);
    if (!kyc || kyc.status !== "success") {
      return { ok: false, message: "KYC must be successful before investing." };
    }

    const accreditation = await accreditationRepository.getByUserId(input.userId);
    if (!accreditation || accreditation.status !== "success") {
      return {
        ok: false,
        message: "Accreditation must be successful before investing.",
      };
    }

    const bankAccount = await bankRepository.getById(input.bankAccountId);
    if (!bankAccount || bankAccount.status !== "success") {
      return {
        ok: false,
        message: "A successfully linked bank account is required.",
      };
    }

    if (bankAccount.availableBalance < input.amount) {
      await auditService.log({
        userId: input.userId,
        action: "investment.created",
        status: "failure",
        details: `Insufficient balance for ${input.amount} ${bankAccount.currency}`,
      });
      return { ok: false, message: "Insufficient balance in the linked account." };
    }

    await bankRepository.updateBalance(
      bankAccount.id,
      Number((bankAccount.availableBalance - input.amount).toFixed(2)),
    );

    const transaction = await transactionRepository.create({
      userId: input.userId,
      bankAccountId: bankAccount.id,
      amount: Number(input.amount.toFixed(2)),
      currency: bankAccount.currency || ESCROW_CURRENCY,
      destinationAccount: ESCROW_ACCOUNT_NAME,
      status: "success",
      referenceId: generateId("wire"),
    });

    await auditService.log({
      userId: input.userId,
      action: "investment.created",
      status: "success",
      details: `Invested ${transaction.amount} ${transaction.currency} to ${ESCROW_ACCOUNT_NAME}`,
    });

    return {
      ok: true,
      message: "Investment recorded successfully.",
      data: transaction,
    };
  },
};
