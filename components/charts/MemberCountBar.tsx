'use client';

import EChart from '@/components/charts/EChart';
import { buildBarAriaLabel, buildBarOption, toEChartsOption } from '@/lib/chart-options';
import type { IndustrySlice } from '@/lib/types';

export interface MemberCountBarProps {
  industries: IndustrySlice[];
  describedById?: string;
}

/** 图 2：各产业方向会员企业数横向条形图。 */
export default function MemberCountBar({ industries, describedById }: MemberCountBarProps) {
  const option = toEChartsOption(buildBarOption(industries));
  return (
    <div className="chart-body">
      <EChart
        option={option}
        height={268}
        ariaLabel={buildBarAriaLabel(industries)}
        describedById={describedById}
        testId="chart-member-count"
      />
    </div>
  );
}
