import { describe, expect, it } from 'vitest';
import { contrastRatio, cyclicAdjacentPairs, MIN_ADJACENT_CONTRAST, normalizeHex } from '@/lib/contrast';
import { designTokens, INDUSTRY_COLOR_KEYS, industryPalette } from '@/lib/tokens';
import mcok from '@/mock/industries.json';
import type { IndustriesPayload } from '@/lib/types';

const payload = mcok as IndustriesPayload;

describe('WCAG 对比度计算', () => {
  it('黑白对比度为 21:1，同色为 1:1', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#123f6d', '#123f6D')).toBeCloseTo(1, 5);
  });

  it('支持三位缩写十六进制', () => {
    expect(normalizeHex('#ABC')).toBe('#aabbcc');
    expect(() => normalizeHex('#12345')).toThrow();
  });

  it('环形图设计令牌按相邻顺序，首尾相接也满足 3:1', () => {
    const pairs = cyclicAdjacentPairs(industryPalette);
    expect(pairs).toHaveLength(6);
    for (const [a, b] of pairs) {
      expect(contrastRatio(a, b)).toBeGreaterThanOrEqual(MIN_ADJACENT_CONTRAST);
    }
  });

  it('mock 数据按显示顺序取色，实际相邻扇区同样满足 3:1', () => {
    const colors = payload.industries.map((item) => designTokens.color.industry[item.colorToken]);
    for (const [a, b] of cyclicAdjacentPairs(colors)) {
      expect(contrastRatio(a, b)).toBeGreaterThanOrEqual(MIN_ADJACENT_CONTRAST);
    }
  });

  it('六个方向没有重复配色，且都来自设计令牌', () => {
    const colors = payload.industries.map((item) => item.colorToken);
    expect(new Set(colors).size).toBe(colors.length);
    for (const key of colors) {
      expect(INDUSTRY_COLOR_KEYS).toContain(key);
    }
  });
});
