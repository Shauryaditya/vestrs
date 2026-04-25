export const STORAGE_KEYS = {
  users: "vestrs.users",
  kycChecks: "vestrs.kycChecks",
  accreditationChecks: "vestrs.accreditationChecks",
  bankAccounts: "vestrs.bankAccounts",
  transactions: "vestrs.transactions",
  auditLogs: "vestrs.auditLogs",
} as const;

export const COUNTRY_OPTIONS = [
  "India",
  "United States",
  "United Kingdom",
  "Singapore",
  "United Arab Emirates",
  "Canada",
  "Australia",
  "Germany",
];

export const KYC_PROVIDER = "Shufti Pro Mock";
export const ACCREDITATION_PROVIDER = "Accred Mock";
export const BANK_PROVIDER = "Plaid Mock";

export const MAX_KYC_ATTEMPTS = 3;
export const MAX_ACCREDITATION_ATTEMPTS = 3;

export const ESCROW_ACCOUNT_NAME = "Vestrs Escrow Account";
export const ESCROW_CURRENCY = "USD";
export const ACTIVE_USER_COOKIE = "vestrs_active_user";
