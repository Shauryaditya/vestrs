export function validateInvestmentAmount(amount: number) {
  if (Number.isNaN(amount) || amount <= 0) {
    return "Investment amount must be greater than zero.";
  }

  return null;
}
