const { calculateFee } = require('../src/fees');

describe('calculateFee', () => {
  // Expected results from the brief
  test.each([
    [10.0, 2.0],
    [50.0, 2.0],
    [66.67, 2.0],
    [100.0, 3.0],
    [1000.0, 30.0],
  ])('amount %p -> fee %p', (amount, expected) => {
    expect(calculateFee(amount)).toBe(expected);
  });

  test('rounds to the nearest cent', () => {
    expect(calculateFee(250)).toBe(7.5);
    expect(calculateFee(75.5)).toBe(2.27); // 2.265 -> 2.27
  });

  test('rejects non-numbers', () => {
    expect(() => calculateFee('100')).toThrow(TypeError);
    expect(() => calculateFee(NaN)).toThrow(TypeError);
  });
});
