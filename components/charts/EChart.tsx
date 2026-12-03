'use client';

import { useEffect, useRef } from 'react';
import * as echarts from 'echarts/core';
import { BarChart, LineChart, PieChart } from 'echarts/charts';
import { GridComponent, LegendComponent, TooltipComponent } from 'echarts/components';
import { CanvasRenderer } from 'echarts/renderers';
import type { EChartsCoreOption } from 'echarts/core';

/**
 * ECharts 采用按需引入：只注册本页用到的饼图、条形图、折线图与网格/提示/图例组件，
 * 由 next 打包进本站静态资源，运行时不访问任何 CDN。
 */
echarts.use([PieChart, BarChart, LineChart, GridComponent, TooltipComponent, LegendComponent, CanvasRenderer]);

export interface EChartProps {
  option: EChartsCoreOption;
  /** 画布高度（px），移动端同高。 */
  height: number;
  /** 屏幕阅读器可读的整体描述；图表本身不可读，明细以下方数据表为准。 */
  ariaLabel: string;
  /** 关联的等价数据表 id，屏幕阅读器可直接跳到明细。 */
  describedById?: string;
  testId: string;
}

export default function EChart({ option, height, ariaLabel, describedById, testId }: EChartProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const chartRef = useRef<ReturnType<typeof echarts.init> | null>(null);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const chart = echarts.init(host, undefined, { renderer: 'canvas' });
    chartRef.current = chart;

    const observer = new ResizeObserver(() => {
      chart.resize();
    });
    observer.observe(host);

    return () => {
      observer.disconnect();
      chart.dispose();
      chartRef.current = null;
    };
  }, []);

  useEffect(() => {
    chartRef.current?.setOption(option, true);
  }, [option]);

  return (
    <div
      ref={hostRef}
      className="chart-canvas"
      data-testid={testId}
      role="img"
      aria-label={ariaLabel}
      aria-describedby={describedById}
      style={{ width: '100%', height }}
    />
  );
}
