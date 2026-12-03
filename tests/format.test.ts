import { describe, expect, it } from 'vitest';
import { formatCount, formatMonthAxis, formatPct, formatSignedPct, formatSnapshotDate } from '@/lib/format';

describe('展示格式化', () => {
  it('整数千分位', () => {
    expect(formatCount(0)).toBe('0');
    expect(formatCount(999)).toBe('999');
    expect(formatCount(1000)).toBe('1,000');
    expect(formatCount(1234567)).toBe('1,234,567');
  });

  it('占比固定两位小数并带百分号', () => {
    expect(formatPct(24)).toBe('24.00%');
    expect(formatPct(16.666)).toBe('16.67%');
  });

  it('带符号百分比', () => {
    expect(formatSignedPct(3.21)).toBe('+3.2%');
    expect(formatSignedPct(-1)).toBe('-1.0%');
  });

  it('快照日期转中文写法', () => {
    expect(formatSnapshotDate('2026-11-30')).toBe('2026 年 11 月 30 日');
    expect(() => formatSnapshotDate('2026/11/30')).toThrow();
  });

  it('图上月份缩写为两位年份', () => {
    expect(formatMonthAxis('2026-11')).toBe('26-11');
    expect(() => formatMonthAxis('202611')).toThrow();
  });

  it('非有限数字直接抛错，避免把 NaN 画进图里', () => {
    expect(() => formatCount(Number.NaN)).toThrow();
    expect(() => formatPct(Number.POSITIVE_INFINITY)).toThrow();
  });
});
