export function maskAccount(accountNumber: string) {
  const trimmed = accountNumber.replace(/\s+/g, "");
  const lastFour = trimmed.slice(-4);
  return `****${lastFour}`;
}
