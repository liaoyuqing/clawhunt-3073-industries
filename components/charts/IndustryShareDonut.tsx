'use client';

import EChart from '@/components/charts/EChart';
import {
  buildDonutAriaLabel,
  buildDonutOption,
  toEChartsOption,
} from '@/lib/chart-options';
import { formatCount } from '@/lib/format';
import type { IndustrySlice } from '@/lib/types';

export interface IndustryShareDonutProps {
  industries: IndustrySlice[];
  totalMembers: number;
  describedById?: string;
}

/** 图 1：各产业方向会员企业占比环形图（配色取自设计令牌）。 */
export default function IndustryShareDonut({
  industries,
  totalMembers,
  describedById,
}: IndustryShareDonutProps) {
  const option = toEChartsOption(buildDonutOption(industries));
  return (
    <div className="chart-body chart-body--donut">
      <EChart
        option={option}
        height={268}
        ariaLabel={buildDonutAriaLabel(industries, totalMembers)}
        describedById={describedById}
        testId="chart-industry-share"
      />
      <div className="donut-center" aria-hidden="true">
        <strong>{formatCount(totalMembers)}</strong>
        <span>会员企业（家）</span>
      </div>
    </div>
  );
}
