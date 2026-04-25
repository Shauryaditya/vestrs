import { db } from "@/lib/db";
import { serializeBankAccount } from "@/lib/serializers";

export const bankRepository = {
  async getById(id: string) {
    const account = await db.bankAccount.findUnique({
      where: { id },
    });

    return account ? serializeBankAccount(account) : undefined;
  },
  async getByUserId(userId: string) {
    const accounts = await db.bankAccount.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return accounts.map(serializeBankAccount);
  },
  async create(input: {
    userId: string;
    bankName: string;
    accountHolderName: string;
    accountNumberMasked: string;
    routingNumber: string;
    status: "success" | "failure";
    availableBalance: number;
    currency: string;
    linkedAt: string;
  }) {
    const account = await db.bankAccount.create({
      data: {
        userId: input.userId,
        bankName: input.bankName,
        accountHolderName: input.accountHolderName,
        accountNumberMasked: input.accountNumberMasked,
        routingNumber: input.routingNumber,
        status: input.status,
        availableBalance: input.availableBalance,
        currency: input.currency,
        linkedAt: new Date(input.linkedAt),
      },
    });

    return serializeBankAccount(account);
  },
  async updateBalance(id: string, availableBalance: number) {
    const account = await db.bankAccount.update({
      where: { id },
      data: { availableBalance },
    });

    return serializeBankAccount(account);
  },
};
