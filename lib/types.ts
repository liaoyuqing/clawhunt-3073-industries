/** 页面与 mock 接口的数据契约（与后端 /v1/industries 保持一致）。 */

export type IndustryColorKey =
  | 'industry-1'
  | 'industry-2'
  | 'industry-3'
  | 'industry-4'
  | 'industry-5'
  | 'industry-6';

/** 单个产业方向：会员企业数与占比，占比由接口直接给出。 */
export interface IndustrySlice {
  id: string;
  name: string;
  /** 会员企业数（家）。 */
  memberCount: number;
  /** 占比（%），两位小数，六个方向合计 100.00。 */
  sharePct: number;
  /** 设计令牌中的配色键，环形图扇区按此取色。 */
  colorToken: IndustryColorKey;
}

/** 近 12 个月趋势点。 */
export interface MonthlyPoint {
  /** 统计月份，YYYY-MM。 */
  month: string;
  /** 当月新增会员企业数。 */
  newMembers: number;
  /** 当月末累计会员企业数。 */
  totalMembers: number;
}

/** /industries 页面所需的全部数据。整份为 null 表示快照尚未生成。 */
export interface IndustriesPayload {
  orgId: string;
  siteId: string;
  /** 快照日期，YYYY-MM-DD。 */
  snapshotDate: string;
  /** 统计口径说明文案，页面底部原样展示。 */
  caliberNote: string;
  /** 会员企业总数，应等于各方向 memberCount 之和。 */
  totalMembers: number;
  industries: IndustrySlice[];
  trend: MonthlyPoint[];
}
