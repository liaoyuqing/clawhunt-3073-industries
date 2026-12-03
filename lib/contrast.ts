/**
 * WCAG 2.1 相对亮度与对比度计算，用于校验"相邻扇区颜色对比度不低于 3:1"。
 */

const HEX_PATTERN = /^#(?:[0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/;

export const MIN_ADJACENT_CONTRAST = 3;

export function normalizeHex(hex: string): string {
  if (!HEX_PATTERN.test(hex)) throw new Error(`不是合法的十六进制颜色：${hex}`);
  if (hex.length === 4) {
    return `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}`.toLowerCase();
  }
  return hex.toLowerCase();
}

function channelToLinear(value: number): number {
  const srgb = value / 255;
  return srgb <= 0.04045 ? srgb / 12.92 : Math.pow((srgb + 0.055) / 1.055, 2.4);
}

export function relativeLuminance(hex: string): number {
  const value = normalizeHex(hex);
  const r = parseInt(value.slice(1, 3), 16);
  const g = parseInt(value.slice(3, 5), 16);
  const b = parseInt(value.slice(5, 7), 16);
  return 0.2126 * channelToLinear(r) + 0.7152 * channelToLinear(g) + 0.0722 * channelToLinear(b);
}

export function contrastRatio(hexA: string, hexB: string): number {
  const a = relativeLuminance(hexA);
  const b = relativeLuminance(hexB);
  const lighter = Math.max(a, b);
  const darker = Math.min(a, b);
  return (lighter + 0.05) / (darker + 0.05);
}

/** 环状相邻对：第 i 项与第 i+1 项，且末项与首项相接。 */
export function cyclicAdjacentPairs<T>(items: readonly T[]): Array<[T, T]> {
  if (items.length < 2) return [];
  const pairs: Array<[T, T]> = [];
  for (let index = 0; index < items.length; index += 1) {
    pairs.push([items[index], items[(index + 1) % items.length]]);
  }
  return pairs;
}
