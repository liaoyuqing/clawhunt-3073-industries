/** 数字与日期的展示格式化，页面与测试共用同一实现。 */

export function formatCount(value: number): string {
  if (!Number.isFinite(value)) throw new Error(`不是有限数字：${value}`);
  const sign = value < 0 ? '-' : '';
  const digits = Math.abs(Math.trunc(value)).toString();
  return sign + digits.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

export function formatPct(value: number): string {
  if (!Number.isFinite(value)) throw new Error(`不是有限数字：${value}`);
  return `${value.toFixed(2)}%`;
}

export function formatSignedPct(value: number): string {
  const sign = value > 0 ? '+' : '';
  return `${sign}${value.toFixed(1)}%`;
}

/** 2026-11-30 -> 2026 年 11 月 30 日 */
export function formatSnapshotDate(isoDate: string): string {
  const matched = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDate);
  if (!matched) throw new Error(`不是合法的日期：${isoDate}`);
  const [, year, month, day] = matched;
  return `${year} 年 ${month} 月 ${day} 日`;
}

/** 2026-11 -> 2026-11（表内保持可排序的原始写法），图上缩写为 26-11。 */
export function formatMonthAxis(month: string): string {
  const matched = /^(\d{4})-(\d{2})$/.exec(month);
  if (!matched) throw new Error(`不是合法的月份：${month}`);
  const [, year, mm] = matched;
  return `${year.slice(2)}-${mm}`;
}
