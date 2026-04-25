import { db } from "@/lib/db";
import { serializeTransaction } from "@/lib/serializers";

export const transactionRepository = {
  async getByUserId(userId: string) {
    const transactions = await db.investmentTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return transactions.map(serializeTransaction);
  },
  async create(input: {
    userId: string;
    bankAccountId: string;
    amount: number;
    currency: string;
    destinationAccount: string;
    status: "success" | "failure";
    referenceId: string;
  }) {
    const transaction = await db.investmentTransaction.create({
      data: input,
    });

    return serializeTransaction(transaction);
  },
};
