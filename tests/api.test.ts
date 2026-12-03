import { describe, expect, it } from 'vitest';
import { assertPayload, clonePayload, fetchIndustries } from '@/lib/industries-api';
import type { IndustriesPayload } from '@/lib/types';

async function loadPayload(): Promise<IndustriesPayload> {
  const payload = await fetchIndustries();
  if (!payload) throw new Error('mock 接口应返回数据');
  return payload;
}

describe('mock 接口 fetchIndustries', () => {
  it('返回 6 个产业方向，且按会员企业数降序排列', async () => {
    const payload = await loadPayload();
    expect(payload.industries).toHaveLength(6);
    const counts = payload.industries.map((item) => item.memberCount);
    expect(counts).toEqual([...counts].sort((a, b) => b - a));
  });

  it('各方向会员企业数之和等于总数 100', async () => {
    const payload = await loadPayload();
    const sum = payload.industries.reduce((acc, item) => acc + item.memberCount, 0);
    expect(sum).toBe(payload.totalMembers);
    expect(payload.totalMembers).toBe(100);
  });

  it('每条占比都等于企业数除以总数，按两位小数四舍五入', async () => {
    const payload = await loadPayload();
    for (const item of payload.industries) {
      const expected = Number(((item.memberCount / payload.totalMembers) * 100).toFixed(2));
      expect(item.sharePct).toBe(expected);
    }
    const shareSum = payload.industries.reduce((acc, item) => acc + item.sharePct, 0);
    expect(Number(shareSum.toFixed(2))).toBe(100);
  });

  it('趋势为 12 个月，累计数等于上月累计加当月新增，末月等于总数', async () => {
    const payload = await loadPayload();
    expect(payload.trend).toHaveLength(12);
    expect(payload.trend[0].month).toBe('2025-12');
    expect(payload.trend[11].month).toBe('2026-11');
    for (let index = 1; index < payload.trend.length; index += 1) {
      const prev = payload.trend[index - 1];
      const current = payload.trend[index];
      expect(current.totalMembers).toBe(prev.totalMembers + current.newMembers);
    }
    expect(payload.trend[11].totalMembers).toBe(payload.totalMembers);
    const newSum = payload.trend.reduce((acc, point) => acc + point.newMembers, 0);
    expect(newSum).toBe(29);
  });

  it('empty 状态返回 null，用于页面空状态分支', async () => {
    await expect(fetchIndustries({ state: 'empty' })).resolves.toBeNull();
  });

  it('返回的是深拷贝，页面改动不会污染 mock 常量', async () => {
    const first = await loadPayload();
    first.industries[0].memberCount = 999;
    const second = await loadPayload();
    expect(second.industries[0].memberCount).toBe(24);
  });

  it('数据契约校验能拦住被篡改的 payload', async () => {
    const payload = clonePayload(await loadPayload());
    payload.totalMembers = 101;
    expect(() => assertPayload(payload)).toThrow(/不一致/);
  });

  it('占比被篡改时校验抛错', async () => {
    const payload = clonePayload(await loadPayload());
    payload.industries[1].sharePct = 12.5;
    expect(() => assertPayload(payload)).toThrow(/占比/);
  });
});
