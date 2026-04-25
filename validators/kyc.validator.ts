import type { User } from "@/lib/types";

export function validateKycEligibility(user: User | undefined) {
  if (!user) {
    return "Create a user before starting KYC.";
  }

  return null;
}
