import { describe, expect, it } from 'vitest';
import {
  buildBarAriaLabel,
  buildBarOption,
  buildDonutAriaLabel,
  buildDonutOption,
  buildLineAriaLabel,
  buildLineOption,
  toRgba,
} from '@/lib/chart-options';
import { contrastRatio } from '@/lib/contrast';
import { designTokens, industryColorOf } from '@/lib/tokens';
import mockJson from '@/mock/industries.json';
import type { IndustriesPayload } from '@/lib/types';

const payload = mockJson as IndustriesPayload;
const { industries, trend, totalMembers } = payload;

describe('环形图 option', () => {
  it('data 的名称与数量逐项等于 mock，顺序一致', () => {
    const option = buildDonutOption(industries);
    expect(option.series[0].data.map((d) => d.name)).toEqual(industries.map((i) => i.name));
    expect(option.series[0].data.map((d) => d.value)).toEqual(industries.map((i) => i.memberCount));
    expect(option.series[0].data.map((d) => d.value)).toEqual([24, 19, 17, 16, 14, 10]);
  });

  it('扇区颜色逐个来自设计令牌', () => {
    const option = buildDonutOption(industries);
    expect(option.series[0].data.map((d) => d.itemStyle.color)).toEqual(
      industries.map((item) => industryColorOf(item.colorToken)),
    );
  });

  it('相邻扇区颜色对比度不低于 3:1（首尾相接）', () => {
    const colors = buildDonutOption(industries).series[0].data.map((d) => d.itemStyle.color);
    for (let index = 0; index < colors.length; index += 1) {
      const next = colors[(index + 1) % colors.length];
      expect(contrastRatio(colors[index], next)).toBeGreaterThanOrEqual(3);
    }
  });

  it('关闭动画，保证截图与测试稳定', () => {
    expect(buildDonutOption(industries).animation).toBe(false);
  });
});

describe('横向条形图 option', () => {
  it('y 轴类目为企业名称，数据为会员企业数，自上而下即降序', () => {
    const option = buildBarOption(industries);
    expect(option.yAxis.data).toEqual(industries.map((i) => i.name));
    expect(option.yAxis.inverse).toBe(true);
    expect(option.series[0].data.map((d) => d.value)).toEqual([24, 19, 17, 16, 14, 10]);
  });

  it('柱子统一使用品牌色令牌，x 轴上限取 5 的整数倍且不小于最大值', () => {
    const option = buildBarOption(industries);
    expect(option.series[0].itemStyle.color).toBe(designTokens.color.brand);
    expect(option.series[0].data.every((d) => d.itemStyle.color === designTokens.color.brand)).toBe(true);
    expect(option.xAxis.max).toBe(25);
    expect(option.xAxis.max).toBeGreaterThanOrEqual(Math.max(...industries.map((i) => i.memberCount)));
  });
});

describe('折线图 option', () => {
  it('x 轴为 12 个月，数据为累计会员企业数', () => {
    const option = buildLineOption(trend);
    expect(option.xAxis.data).toEqual(trend.map((point) => point.month));
    expect(option.xAxis.data).toHaveLength(12);
    expect(option.series[0].data).toEqual(trend.map((point) => point.totalMembers));
    expect(option.series[0].data[11]).toBe(100);
  });

  it('y 轴下界按 5 取整，保证趋势看得见而不从 0 开始', () => {
    const option = buildLineOption(trend);
    expect(option.yAxis.min({ min: 73 })).toBe(70);
    expect(option.yAxis.min({ min: 71 })).toBe(70);
    expect(option.yAxis.min({ min: 100 })).toBe(95);
    expect(option.yAxis.min({ min: 1 })).toBe(0);
  });

  it('月份标签缩写成两位年份', () => {
    const option = buildLineOption(trend);
    expect(option.xAxis.axisLabel.formatter('2026-11')).toBe('26-11');
  });
});

describe('图表无障碍描述', () => {
  it('环形图描述包含总数与每个方向的占比', () => {
    const label = buildDonutAriaLabel(industries, totalMembers);
    expect(label).toContain('100 家');
    expect(label).toContain('智能制造与装备 24.00%');
    expect(label).toContain('金融与专业服务 10.00%');
  });

  it('条形图描述包含每个方向的企业数', () => {
    const label = buildBarAriaLabel(industries);
    expect(label).toContain('数字内容与文创 19 家');
  });

  it('折线图描述给出首末月份与首末数值', () => {
    const label = buildLineAriaLabel(trend);
    expect(label).toContain('2025-12 至 2026-11');
    expect(label).toContain('由 74 家增至 100 家');
  });
});

describe('颜色工具', () => {
  it('十六进制转 rgba 用于面积填充', () => {
    expect(toRgba('#0f5f9e', 0.12)).toBe('rgba(15, 95, 158, 0.12)');
  });
});
