export type ProviderStatus = "success" | "failure" | "pending";

export type AuditAction =
  | "user.created"
  | "kyc.submitted"
  | "accreditation.submitted"
  | "bank.linked"
  | "investment.created";

export interface User {
  id: string;
  name: string;
  email: string;
  nationality: string;
  domicile: string;
  phoneNumber: string;
  createdAt: string;
}

export interface KycCheck {
  id: string;
  userId: string;
  provider: string;
  status: ProviderStatus;
  attempts: number;
  maxAttempts: number;
  lastCheckedAt: string;
  referenceId: string;
}

export interface AccreditationCheck {
  id: string;
  userId: string;
  provider: string;
  status: ProviderStatus;
  attempts: number;
  maxAttempts: number;
  eta: string;
  lastCheckedAt: string;
  referenceId: string;
}

export interface BankAccount {
  id: string;
  userId: string;
  bankName: string;
  accountHolderName: string;
  accountNumberMasked: string;
  routingNumber: string;
  status: "success" | "failure";
  availableBalance: number;
  currency: string;
  linkedAt: string;
}

export interface InvestmentTransaction {
  id: string;
  userId: string;
  bankAccountId: string;
  amount: number;
  currency: string;
  destinationAccount: string;
  status: "success" | "failure";
  createdAt: string;
  referenceId: string;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  action: AuditAction;
  status: ProviderStatus | "created";
  details: string;
}

export interface CreateUserInput {
  name: string;
  email: string;
  nationality: string;
  domicile: string;
  phoneNumber: string;
}

export interface LinkBankInput {
  bankName: string;
  accountHolderName: string;
  accountNumber: string;
  routingNumber: string;
  availableBalance: number;
  currency: string;
}

export interface CreateInvestmentInput {
  userId: string;
  bankAccountId: string;
  amount: number;
}

export interface ServiceResponse<T> {
  ok: boolean;
  message: string;
  data?: T;
}

export interface FlowSummary {
  currentUser: User | null;
  kycCheck: KycCheck | null;
  accreditationCheck: AccreditationCheck | null;
  bankAccounts: BankAccount[];
  transactions: InvestmentTransaction[];
  auditLogs: AuditLogEntry[];
}
