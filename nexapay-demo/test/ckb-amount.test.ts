import { describe, expect, it } from 'vitest';
import { ckbToShannons } from '../src/lib/ckb-amount';

describe('ckbToShannons', () => {
  it.each([
    ['1', '100000000'],
    ['1.0', '100000000'],
    ['1.25', '125000000'],
    ['0.1', '10000000'],
    ['0.00000001', '1'],
    ['12.34567890', '1234567890'],
    ['100', '10000000000'],
  ])('converts %s CKB into %s shannons', (input, expected) => {
    expect(ckbToShannons(input)).toBe(expected);
  });

  it.each([
    '',
    '0',
    '0.0',
    '-1',
    '1.000000001',
    '1.123456789',
    'abc',
    '1.2.3',
    '1e5',
    '01',
    '  ',
  ])('rejects invalid amount: %s', (input) => {
    expect(() => ckbToShannons(input)).toThrow();
  });

  it('rejects amounts exceeding the Fiber u128 limit', () => {
    expect(() =>
      ckbToShannons('3402823669209384634633746074318'),
    ).toThrow('maximum supported value');
  });

  it('accepts the largest whole CKB amount that fits in u128 shannons', () => {
    expect(
      ckbToShannons('3402823669209384634633746074316.85477580'),
    ).toBe('340282366920938463463374607431685477580');
  });
});
