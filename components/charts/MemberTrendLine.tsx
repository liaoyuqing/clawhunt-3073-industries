'use client';

import EChart from '@/components/charts/EChart';
import { buildLineAriaLabel, buildLineOption, toEChartsOption } from '@/lib/chart-options';
import type { MonthlyPoint } from '@/lib/types';

export interface MemberTrendLineProps {
  trend: MonthlyPoint[];
  describedById?: string;
}

/** 图 3：近 12 个月会员企业总数折线图。 */
export default function MemberTrendLine({ trend, describedById }: MemberTrendLineProps) {
  const option = toEChartsOption(buildLineOption(trend));
  return (
    <div className="chart-body">
      <EChart
        option={option}
        height={300}
        ariaLabel={buildLineAriaLabel(trend)}
        describedById={describedById}
        testId="chart-member-trend"
      />
    </div>
  );
}
