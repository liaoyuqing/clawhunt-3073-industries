import rawMock from '@/mock/industries.json';
import type { IndustriesPayload } from '@/lib/types';
import { INDUSTRY_COLOR_KEYS } from '@/lib/tokens';

/**
 * mock 接口层。真实对接时把 fetchIndustries 换成后端 GET /v1/industries 的请求，
 * 返回结构保持 IndustriesPayload 不变即可，页面与图表无需改动。
 */

export type MockState = 'ready' | 'empty';

export interface FetchIndustriesOptions {
  /** ready：返回快照数据；empty：模拟快照尚未生成，返回 null。 */
  state?: MockState;
}

const TREND_MONTHS = 12;

/** 深拷贝一份，避免页面渲染过程改到 mock 常量。 */
export function clonePayload(payload: IndustriesPayload): IndustriesPayload {
  return JSON.parse(JSON.stringify(payload)) as IndustriesPayload;
}

/**
 * 校验数据契约。字段缺失或口径自相矛盾时直接抛错，
 * 避免把错数据静默画进图表。
 */
export function assertPayload(payload: IndustriesPayload): void {
  if (!payload || typeof payload !== 'object') throw new Error('industries payload 缺失');
  if (!/^\d{4}-\d{2}-\d{2}$/.test(payload.snapshotDate)) throw new Error('snapshotDate 格式应为 YYYY-MM-DD');
  if (!payload.caliberNote || payload.caliberNote.trim().length < 10) throw new Error('口径说明缺失');
  if (!Array.isArray(payload.industries) || payload.industries.length === 0) throw new Error('产业方向列表为空');

  const sum = payload.industries.reduce((acc, item) => acc + item.memberCount, 0);
  if (sum !== payload.totalMembers) {
    throw new Error(`会员企业数合计 ${sum} 与总数 ${payload.totalMembers} 不一致`);
  }

  payload.industries.forEach((item, index) => {
    if (!item.id || !item.name) throw new Error(`第 ${index + 1} 个产业方向缺少 id 或名称`);
    if (!(item.memberCount > 0)) throw new Error(`${item.name} 的会员企业数应为正数`);
    if (!INDUSTRY_COLOR_KEYS.includes(item.colorToken)) {
      throw new Error(`${item.name} 使用了未知配色 ${item.colorToken}`);
    }
    const expected = Number(((item.memberCount / payload.totalMembers) * 100).toFixed(2));
    if (Math.abs(expected - item.sharePct) > 0.001) {
      throw new Error(`${item.name} 的占比 ${item.sharePct} 与按企业数计算的 ${expected} 不一致`);
    }
    if (index > 0 && payload.industries[index - 1].memberCount < item.memberCount) {
      throw new Error('产业方向需按会员企业数降序排列');
    }
  });

  const pctSum = payload.industries.reduce((acc, item) => acc + item.sharePct, 0);
  if (Math.abs(pctSum - 100) > 0.05) throw new Error(`占比合计 ${pctSum} 偏离 100%`);

  if (!Array.isArray(payload.trend) || payload.trend.length !== TREND_MONTHS) {
    throw new Error(`趋势应有 ${TREND_MONTHS} 个月的数据`);
  }
  payload.trend.forEach((point, index) => {
    if (!/^\d{4}-\d{2}$/.test(point.month)) throw new Error(`第 ${index + 1} 个趋势点月份格式错误`);
    if (point.newMembers < 0) throw new Error(`${point.month} 的新增企业数为负`);
    if (index > 0) {
      const prev = payload.trend[index - 1];
      if (point.totalMembers !== prev.totalMembers + point.newMembers) {
        throw new Error(`${point.month} 的累计数与上月累计加新增不相等`);
      }
    }
  });
  if (payload.trend[payload.trend.length - 1].totalMembers !== payload.totalMembers) {
    throw new Error('趋势最后一月的累计数应等于会员企业总数');
  }
}

export async function fetchIndustries(
  options: FetchIndustriesOptions = {},
): Promise<IndustriesPayload | null> {
  if (options.state === 'empty') return null;
  const payload = rawMock as IndustriesPayload;
  assertPayload(payload);
  return clonePayload(payload);
}

/** 供 /api/industries 路由使用的同步读取。 */
export function getMockPayload(): IndustriesPayload {
  const payload = rawMock as IndustriesPayload;
  assertPayload(payload);
  return clonePayload(payload);
}
