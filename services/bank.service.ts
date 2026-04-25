import type { BankAccount, LinkBankInput, ServiceResponse } from "@/lib/types";
import { bankRepository } from "@/repositories/bank.repo";
import { userRepository } from "@/repositories/user.repo";
import { auditService } from "@/services/audit.service";
import { maskAccount } from "@/utils/maskAccount";

export const bankService = {
  async link(
    userId: string,
    input: LinkBankInput,
  ): Promise<ServiceResponse<BankAccount>> {
    const user = await userRepository.getById(userId);
    if (!user) {
      return { ok: false, message: "Create a user before linking a bank." };
    }

    if (!input.bankName.trim() || !input.accountHolderName.trim()) {
      return { ok: false, message: "Bank name and account holder are required." };
    }

    if (!/^\d{6,18}$/.test(input.accountNumber.trim())) {
      return { ok: false, message: "Enter a valid account number." };
    }

    if (!/^\d{6,12}$/.test(input.routingNumber.trim())) {
      return { ok: false, message: "Enter a valid routing number." };
    }

    if (input.availableBalance <= 0) {
      return {
        ok: false,
        message: "Available balance must be greater than zero.",
      };
    }

    const isSuccessful = Math.random() < 0.75;
    const account = await bankRepository.create({
      userId,
      bankName: input.bankName.trim(),
      accountHolderName: input.accountHolderName.trim(),
      accountNumberMasked: maskAccount(input.accountNumber),
      routingNumber: input.routingNumber.trim(),
      status: isSuccessful ? "success" : "failure",
      availableBalance: Number(input.availableBalance),
      currency: input.currency,
      linkedAt: new Date().toISOString(),
    });

    await auditService.log({
      userId,
      action: "bank.linked",
      status: account.status,
      details: `Plaid Mock linked ${account.bankName} ${account.accountNumberMasked}`,
    });

    return {
      ok: isSuccessful,
      message: isSuccessful
        ? "Bank linked successfully."
        : "Bank linking failed. Retry with the same or different account.",
      data: account,
    };
  },
};
