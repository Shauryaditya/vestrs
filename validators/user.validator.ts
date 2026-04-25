import type { CreateUserInput } from "@/lib/types";

export function validateUserInput(input: CreateUserInput) {
  if (!input.name.trim()) {
    return "Name is required.";
  }

  if (!/^\S+@\S+\.\S+$/.test(input.email)) {
    return "Please enter a valid email address.";
  }

  if (!input.nationality.trim() || !input.domicile.trim()) {
    return "Nationality and domicile are required.";
  }

  if (!/^[+\d][\d\s-]{7,}$/.test(input.phoneNumber.trim())) {
    return "Please enter a valid phone number.";
  }

  return null;
}
