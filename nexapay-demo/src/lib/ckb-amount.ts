const SHANNONS_PER_CKB = 100_000_000n;
const MAX_U128 = (1n << 128n) - 1n;

/**
 * Convert a positive decimal CKB amount into integer shannons.
 * No floating-point arithmetic is used.
 */
export function ckbToShannons(value: string): string {
  const normalized = value.trim();

  if (!/^(0|[1-9]\d*)(\.\d{1,8})?$/.test(normalized)) {
    throw new Error('Enter a valid CKB amount with up to 8 decimal places');
  }

  const [whole, fraction = ''] = normalized.split('.');
  const fractionalShannons = BigInt(
    fraction.padEnd(8, '0') || '0',
  );

  const amount =
    BigInt(whole) * SHANNONS_PER_CKB + fractionalShannons;

  if (amount <= 0n) {
    throw new Error('Amount must be greater than zero');
  }

  if (amount > MAX_U128) {
    throw new Error('Amount exceeds the maximum supported value');
  }

  return amount.toString();
}
