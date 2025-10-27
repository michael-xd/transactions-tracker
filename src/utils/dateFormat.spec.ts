import { formatTransactionDate } from './dateFormat';

describe('formatTransactionDate', () => {
  it('formats timestamp to YYYY-MM-DD HH:mm format', () => {
    // timestamp: June 14, 2022, 15:45:35 UTC
    const timestamp = 1655220335000;
    const result = formatTransactionDate(timestamp);

    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });

  it('pads single-digit hours and minutes with leading zeros', () => {
    // timestamp: Jan 1, 2022, 03:05:00 UTC
    const timestamp = 1641006300000;
    const result = formatTransactionDate(timestamp);

    expect(result).toHaveLength(16);
    expect(result).toMatch(/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}$/);
  });
});
