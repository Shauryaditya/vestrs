import type {
  AccreditationCheck as PrismaAccreditationCheck,
  AuditLog,
  BankAccount as PrismaBankAccount,
  InvestmentTransaction as PrismaInvestmentTransaction,
  KycCheck as PrismaKycCheck,
  User as PrismaUser,
} from "@prisma/client";
import type {
  AccreditationCheck,
  AuditLogEntry,
  BankAccount,
  InvestmentTransaction,
  KycCheck,
  User,
} from "@/lib/types";

export function serializeUser(user: PrismaUser): User {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    nationality: user.nationality,
    domicile: user.domicile,
    phoneNumber: user.phoneNumber,
    createdAt: user.createdAt.toISOString(),
  };
}

export function serializeKycCheck(check: PrismaKycCheck): KycCheck {
  return {
    id: check.id,
    userId: check.userId,
    provider: check.provider,
    status: check.status,
    attempts: check.attempts,
    maxAttempts: check.maxAttempts,
    lastCheckedAt: check.lastCheckedAt.toISOString(),
    referenceId: check.referenceId,
  };
}

export function serializeAccreditationCheck(
  check: PrismaAccreditationCheck,
): AccreditationCheck {
  return {
    id: check.id,
    userId: check.userId,
    provider: check.provider,
    status: check.status,
    attempts: check.attempts,
    maxAttempts: check.maxAttempts,
    eta: check.eta,
    lastCheckedAt: check.lastCheckedAt.toISOString(),
    referenceId: check.referenceId,
  };
}

export function serializeBankAccount(account: PrismaBankAccount): BankAccount {
  return {
    id: account.id,
    userId: account.userId,
    bankName: account.bankName,
    accountHolderName: account.accountHolderName,
    accountNumberMasked: account.accountNumberMasked,
    routingNumber: account.routingNumber,
    status: account.status as "success" | "failure",
    availableBalance: Number(account.availableBalance),
    currency: account.currency,
    linkedAt: account.linkedAt.toISOString(),
  };
}

export function serializeTransaction(
  transaction: PrismaInvestmentTransaction,
): InvestmentTransaction {
  return {
    id: transaction.id,
    userId: transaction.userId,
    bankAccountId: transaction.bankAccountId,
    amount: Number(transaction.amount),
    currency: transaction.currency,
    destinationAccount: transaction.destinationAccount,
    status: transaction.status as "success" | "failure",
    createdAt: transaction.createdAt.toISOString(),
    referenceId: transaction.referenceId,
  };
}

export function serializeAuditLog(log: AuditLog): AuditLogEntry {
  return {
    id: log.id,
    timestamp: log.timestamp.toISOString(),
    userId: log.userId,
    action: log.action as AuditLogEntry["action"],
    status: log.status as AuditLogEntry["status"],
    details: log.details,
  };
}
