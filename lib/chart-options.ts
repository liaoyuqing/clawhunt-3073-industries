import type { EChartsCoreOption } from 'echarts/core';
import { designTokens, industryColorOf } from '@/lib/tokens';
import { formatCount, formatMonthAxis } from '@/lib/format';
import type { IndustrySlice, MonthlyPoint } from '@/lib/types';

/**
 * 三个图表的 option 构造器。纯函数，不触碰 DOM，
 * 因此可以直接在单元测试里比对"图表用的就是表格里的同一批数字"。
 */

export interface DonutDatum {
  name: string;
  value: number;
  /** 由设计令牌派生的扇区填充色。 */
  itemStyle: { color: string };
}

export interface DonutOptionShape {
  animation: boolean;
  tooltip: {
    trigger: 'item';
    formatter: (params: { name?: string; value?: number; percent?: number }) => string;
  };
  series: Array<{
    name: string;
    type: 'pie';
    radius: [string, string];
    center: [string, string];
    avoidLabelOverlap: boolean;
    itemStyle: { borderColor: string; borderWidth: number };
    label: { formatter: string; color: string; fontSize: number; fontWeight: number };
    labelLine: { length: number; length2: number; lineStyle: { color: string } };
    data: DonutDatum[];
  }>;
}

export interface BarDatum {
  value: number;
  itemStyle: { color: string };
}

export interface BarOptionShape {
  animation: boolean;
  grid: { left: number; right: number; top: number; bottom: number; containLabel: boolean };
  tooltip: { trigger: 'item'; formatter: (params: { name?: string; value?: number }) => string };
  xAxis: {
    type: 'value';
    min: number;
    max: number;
    axisLabel: { color: string; fontSize: number };
    splitLine: { lineStyle: { color: string; type: string } };
    axisLine: { show: boolean };
    axisTick: { show: boolean };
  };
  yAxis: {
    type: 'category';
    inverse: boolean;
    data: string[];
    axisLabel: { color: string; fontSize: number };
    axisLine: { show: boolean };
    axisTick: { show: boolean };
  };
  series: Array<{
    name: string;
    type: 'bar';
    barMaxWidth: number;
    data: BarDatum[];
    itemStyle: { color: string; borderRadius: [number, number, number, number] };
    label: { show: boolean; position: 'right'; color: string; fontSize: number; formatter: string };
    showBackground: boolean;
    backgroundStyle: { color: string };
  }>;
}

export interface LineOptionShape {
  animation: boolean;
  grid: { left: number; right: number; top: number; bottom: number; containLabel: boolean };
  tooltip: {
    trigger: 'axis';
    formatter: (params: Array<{ axisValueLabel?: string; value?: number; seriesName?: string }>) => string;
  };
  xAxis: {
    type: 'category';
    boundaryGap: boolean;
    data: string[];
    axisLabel: { color: string; fontSize: number; formatter: (value: string) => string };
    axisLine: { lineStyle: { color: string } };
    axisTick: { show: boolean };
  };
  yAxis: {
    type: 'value';
    scale: boolean;
    min: (value: { min: number }) => number;
    axisLabel: { color: string; fontSize: number; formatter: (value: number) => string };
    splitLine: { lineStyle: { color: string; type: string } };
  };
  series: Array<{
    name: string;
    type: 'line';
    smooth: boolean;
    symbol: string;
    symbolSize: number;
    data: number[];
    lineStyle: { width: number; color: string };
    itemStyle: { color: string };
    areaStyle: { color: string };
  }>;
}

const { color, chart } = designTokens;

/** #rrggbb + alpha -> rgba()，用于折线图面积填充。 */
export function toRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/** 环形图：各产业方向占比，扇区颜色按 colorToken 从设计令牌取。 */
export function buildDonutOption(industries: readonly IndustrySlice[]): DonutOptionShape {
  return {
    animation: false,
    tooltip: {
      trigger: 'item',
      formatter: (params) => `${params.name}：${formatCount(params.value ?? 0)} 家（${(params.percent ?? 0).toFixed(2)}%）`,
    },
    series: [
      {
        name: '产业方向占比',
        type: 'pie',
        radius: [chart.donutInnerRadius, chart.donutOuterRadius],
        center: chart.donutCenter,
        avoidLabelOverlap: true,
        itemStyle: { borderColor: color.surface, borderWidth: 2 },
        label: { formatter: '{d}%', color: color.textSecondary, fontSize: 12, fontWeight: 500 },
        labelLine: { length: 6, length2: 8, lineStyle: { color: color.borderStrong } },
        data: industries.map((item) => ({
          name: item.name,
          value: item.memberCount,
          itemStyle: { color: industryColorOf(item.colorToken) },
        })),
      },
    ],
  };
}

/** 横向条形图：各方向会员企业数，降序自上而下。 */
export function buildBarOption(industries: readonly IndustrySlice[]): BarOptionShape {
  const maxValue = industries.reduce((acc, item) => Math.max(acc, item.memberCount), 0);
  return {
    animation: false,
    grid: { left: 8, right: 40, top: 8, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'item',
      formatter: (params) => `${params.name}：${formatCount(params.value ?? 0)} 家`,
    },
    xAxis: {
      type: 'value',
      min: 0,
      max: Math.max(10, Math.ceil(maxValue / 5) * 5),
      axisLabel: { color: color.textMuted, fontSize: 11 },
      splitLine: { lineStyle: { color: color.border, type: 'dashed' } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'category',
      inverse: true,
      data: industries.map((item) => item.name),
      axisLabel: { color: color.textSecondary, fontSize: 12 },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: '会员企业数',
        type: 'bar',
        barMaxWidth: chart.barMaxWidth,
        data: industries.map((item) => ({
          value: item.memberCount,
          itemStyle: { color: color.brand },
        })),
        itemStyle: { color: color.brand, borderRadius: [0, 4, 4, 0] },
        label: {
          show: true,
          position: 'right',
          color: color.textSecondary,
          fontSize: 12,
          formatter: '{c}',
        },
        showBackground: true,
        backgroundStyle: { color: color.surfaceMuted },
      },
    ],
  };
}

/** 折线图：近 12 个月会员企业总数趋势。 */
export function buildLineOption(trend: readonly MonthlyPoint[]): LineOptionShape {
  return {
    animation: false,
    grid: { left: 8, right: 24, top: 16, bottom: 8, containLabel: true },
    tooltip: {
      trigger: 'axis',
      formatter: (params) => {
        const first = params[0];
        const point = trend.find((item) => item.month === first?.axisValueLabel);
        const suffix = point ? `（当月新增 ${formatCount(point.newMembers)} 家）` : '';
        return `${first?.axisValueLabel ?? ''}：会员企业 ${formatCount(first?.value ?? 0)} 家${suffix}`;
      },
    },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: trend.map((point) => point.month),
      axisLabel: {
        color: color.textMuted,
        fontSize: 11,
        formatter: (value: string) => formatMonthAxis(value),
      },
      axisLine: { lineStyle: { color: color.borderStrong } },
      axisTick: { show: false },
    },
    yAxis: {
      type: 'value',
      scale: true,
      min: (value) => Math.max(0, Math.floor((value.min - 1) / 5) * 5),
      axisLabel: {
        color: color.textMuted,
        fontSize: 11,
        formatter: (value: number) => formatCount(value),
      },
      splitLine: { lineStyle: { color: color.border, type: 'dashed' } },
    },
    series: [
      {
        name: '会员企业总数',
        type: 'line',
        smooth: true,
        symbol: 'circle',
        symbolSize: 6,
        data: trend.map((point) => point.totalMembers),
        lineStyle: { width: chart.lineWidth, color: color.brand },
        itemStyle: { color: color.brand },
        areaStyle: { color: toRgba(color.brand, 0.12) },
      },
    ],
  };
}

/** 图表给屏幕阅读器的整体描述（表格另有一份可读明细）。 */
export function buildDonutAriaLabel(industries: readonly IndustrySlice[], totalMembers: number): string {
  const detail = industries
    .map((item) => `${item.name} ${item.sharePct.toFixed(2)}%`)
    .join('，');
  return `环形图：共 ${formatCount(totalMembers)} 家会员企业，${detail}；相同数字见下方数据表`;
}

export function buildBarAriaLabel(industries: readonly IndustrySlice[]): string {
  const detail = industries.map((item) => `${item.name} ${formatCount(item.memberCount)} 家`).join('，');
  return `横向条形图：各产业方向会员企业数，${detail}；相同数字见下方数据表`;
}

export function buildLineAriaLabel(trend: readonly MonthlyPoint[]): string {
  const first = trend[0];
  const last = trend[trend.length - 1];
  return `折线图：${first.month} 至 ${last.month} 会员企业总数由 ${formatCount(first.totalMembers)} 家增至 ${formatCount(last.totalMembers)} 家；相同数字见下方数据表`;
}

/** 组件层把结构化 option 交给 ECharts 时的唯一转换点。 */
export function toEChartsOption(option: unknown): EChartsCoreOption {
  return option as EChartsCoreOption;
}
