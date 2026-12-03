import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import IndustryShareDonut from '@/components/charts/IndustryShareDonut';
import MemberCountBar from '@/components/charts/MemberCountBar';
import MemberTrendLine from '@/components/charts/MemberTrendLine';
import mockJson from '@/mock/industries.json';
import type { IndustriesPayload } from '@/lib/types';

const payload = mockJson as IndustriesPayload;

interface ChartStub {
  setOption: (option: unknown, notMerge?: boolean) => void;
  resize: () => void;
  dispose: () => void;
}

function currentChart(): ChartStub {
  const chart = (globalThis as unknown as { __echartsChart?: ChartStub }).__echartsChart;
  if (!chart) throw new Error('EChart 没有初始化 echarts 实例');
  return chart;
}

function firstOption<T>(): T {
  const calls = (currentChart().setOption as unknown as { mock: { calls: unknown[][] } }).mock.calls;
  expect(calls.length).toBeGreaterThan(0);
  return calls[0][0] as T;
}

describe('图表组件把数据交给 ECharts', () => {
  it('环形图：setOption 收到的扇区数值与名称来自 mock', () => {
    render(<IndustryShareDonut industries={payload.industries} totalMembers={payload.totalMembers} />);
    const option = firstOption<{ series: Array<{ data: Array<{ name: string; value: number }> }> }>();
    expect(option.series[0].data.map((d) => d.value)).toEqual([24, 19, 17, 16, 14, 10]);
    expect(option.series[0].data[0].name).toBe('智能制造与装备');
  });

  it('条形图：setOption 收到的类目与数值来自 mock', () => {
    render(<MemberCountBar industries={payload.industries} />);
    const option = firstOption<{
      yAxis: { data: string[] };
      series: Array<{ data: Array<{ value: number }> }>;
    }>();
    expect(option.yAxis.data).toEqual(payload.industries.map((item) => item.name));
    expect(option.series[0].data.map((d) => d.value)).toEqual([24, 19, 17, 16, 14, 10]);
  });

  it('折线图：setOption 收到的 12 个点与 mock 累计数一致', () => {
    render(<MemberTrendLine trend={payload.trend} />);
    const option = firstOption<{ series: Array<{ data: number[] }> }>();
    expect(option.series[0].data).toHaveLength(12);
    expect(option.series[0].data).toEqual(payload.trend.map((point) => point.totalMembers));
  });

  it('图表容器是 role=img，并带可读的 aria-label', () => {
    render(<IndustryShareDonut industries={payload.industries} totalMembers={payload.totalMembers} />);
    const chart = screen.getByTestId('chart-industry-share');
    expect(chart).toHaveAttribute('role', 'img');
    expect(chart.getAttribute('aria-label')).toContain('100 家');
  });

  it('传入 describedById 时用 aria-describedby 指向等价数据表', () => {
    render(
      <IndustryShareDonut
        industries={payload.industries}
        totalMembers={payload.totalMembers}
        describedById="table-industry-share"
      />,
    );
    expect(screen.getByTestId('chart-industry-share')).toHaveAttribute(
      'aria-describedby',
      'table-industry-share',
    );
  });
});
