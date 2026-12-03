'use client';

import ChartCard from '@/components/ChartCard';
import DataTable, { type DataTableColumn } from '@/components/DataTable';
import EmptyState from '@/components/EmptyState';
import SnapshotFooter from '@/components/SnapshotFooter';
import IndustryShareDonut from '@/components/charts/IndustryShareDonut';
import MemberCountBar from '@/components/charts/MemberCountBar';
import MemberTrendLine from '@/components/charts/MemberTrendLine';
import { formatCount, formatPct } from '@/lib/format';
import { industryColorOf } from '@/lib/tokens';
import type { IndustriesPayload, IndustrySlice, MonthlyPoint } from '@/lib/types';

export interface IndustriesScreenProps {
  /** 接口返回的整份数据；null 表示快照尚未生成。 */
  payload: IndustriesPayload | null;
}

type RankedIndustry = IndustrySlice & { rank: number };

/** 近 12 个月净增：末月累计 - 首月新增之前的基数。 */
export function computeNetGrowth(trend: readonly MonthlyPoint[]): number {
  const first = trend[0];
  const last = trend[trend.length - 1];
  return last.totalMembers - (first.totalMembers - first.newMembers);
}

const industryColumns: Array<DataTableColumn<IndustrySlice>> = [
  {
    key: 'name',
    header: '产业方向',
    align: 'left',
    render: (row) => (
      <span className="cell-name">
        <span
          className="swatch"
          style={{ backgroundColor: industryColorOf(row.colorToken) }}
          aria-hidden="true"
        />
        {row.name}
      </span>
    ),
  },
  {
    key: 'memberCount',
    header: '会员企业数（家）',
    render: (row) => formatCount(row.memberCount),
  },
  {
    key: 'sharePct',
    header: '占比',
    render: (row) => formatPct(row.sharePct),
  },
];

const rankedColumns: Array<DataTableColumn<RankedIndustry>> = [
  {
    key: 'rank',
    header: '排名',
    align: 'left',
    render: (row) => formatCount(row.rank),
  },
  {
    key: 'name',
    header: '产业方向',
    align: 'left',
    render: (row) => row.name,
  },
  {
    key: 'memberCount',
    header: '会员企业数（家）',
    render: (row) => formatCount(row.memberCount),
  },
];

const trendColumns: Array<DataTableColumn<MonthlyPoint>> = [
  {
    key: 'month',
    header: '统计月份',
    align: 'left',
    render: (row) => row.month,
  },
  {
    key: 'newMembers',
    header: '当月新增（家）',
    render: (row) => formatCount(row.newMembers),
  },
  {
    key: 'totalMembers',
    header: '累计会员企业（家）',
    render: (row) => formatCount(row.totalMembers),
  },
];

function IndustriesContent({ payload }: { payload: IndustriesPayload }) {
  const ranked: RankedIndustry[] = payload.industries.map((item, index) => ({
    ...item,
    rank: index + 1,
  }));
  const shareSum = payload.industries.reduce((acc, item) => acc + item.sharePct, 0);
  const newSum = payload.trend.reduce((acc, point) => acc + point.newMembers, 0);
  const netGrowth = computeNetGrowth(payload.trend);

  return (
    <>
      <section className="stat-strip" data-testid="stat-strip" aria-label="会员数据概览">
        <div className="stat">
          <p className="stat-value">
            {formatCount(payload.totalMembers)}
            <span className="stat-unit">家</span>
          </p>
          <p className="stat-label">会员企业总数</p>
        </div>
        <div className="stat">
          <p className="stat-value">
            {formatCount(payload.industries.length)}
            <span className="stat-unit">个</span>
          </p>
          <p className="stat-label">覆盖产业方向</p>
        </div>
        <div className="stat">
          <p className="stat-value">
            +{formatCount(netGrowth)}
            <span className="stat-unit">家</span>
          </p>
          <p className="stat-label">近 12 个月净增</p>
        </div>
      </section>

      <div className="grid">
        <ChartCard
          id="industry-share"
          index={1}
          title="产业方向占比"
          hint="环形图 · 扇区配色取自设计令牌，相邻扇区对比度不低于 3:1"
          chart={
            <IndustryShareDonut
              industries={payload.industries}
              totalMembers={payload.totalMembers}
              describedById="table-industry-share"
            />
          }
          table={
            <DataTable
              id="table-industry-share"
              caption="表 1 · 各产业方向会员企业数与占比（与上方环形图同源）"
              columns={industryColumns}
              rows={payload.industries}
              rowKey={(row) => row.id}
              footer={{
                label: '合计',
                cells: [formatCount(payload.totalMembers), formatPct(shareSum)],
              }}
            />
          }
        />

        <ChartCard
          id="member-count"
          index={2}
          title="各方向会员企业数"
          hint="横向条形图 · 按会员企业数降序排列"
          chart={<MemberCountBar industries={payload.industries} describedById="table-member-count" />}
          table={
            <DataTable
              id="table-member-count"
              caption="表 2 · 各产业方向会员企业数排名（与上方条形图同源）"
              columns={rankedColumns}
              rows={ranked}
              rowKey={(row) => row.id}
            />
          }
        />

        <ChartCard
          id="member-trend"
          index={3}
          title="近 12 个月会员企业增长"
          hint="折线图 · 每月末累计会员企业数，悬停可看当月新增"
          wide
          chart={<MemberTrendLine trend={payload.trend} describedById="table-member-trend" />}
          table={
            <DataTable
              id="table-member-trend"
              caption="表 3 · 近 12 个月会员企业数逐月明细（与上方折线图同源）"
              columns={trendColumns}
              rows={payload.trend}
              rowKey={(row) => row.month}
              footer={{ label: '近 12 个月合计', cells: [formatCount(newSum), formatCount(payload.totalMembers)] }}
            />
          }
        />
      </div>

      <SnapshotFooter payload={payload} />
    </>
  );
}

/** /industries 页面主体：数据与空状态两条分支。 */
export default function IndustriesScreen({ payload }: IndustriesScreenProps) {
  return (
    <main className="page" id="main">
      <header className="page-head">
        <p className="page-eyebrow">会员空间平台 · 官网与入会申请</p>
        <h1 className="page-title">产业方向统计</h1>
        <p className="page-lead">
          按产业方向查看会员企业的分布、数量与近 12 个月增长。每张图表下方都有一张数字一致的数据表：屏幕阅读器读表，
          图表加载失败时由表兜底。
        </p>
      </header>
      {payload ? <IndustriesContent payload={payload} /> : <EmptyState />}
    </main>
  );
}
