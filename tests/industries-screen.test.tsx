import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import IndustriesScreen from '@/components/IndustriesScreen';
import { formatCount, formatPct, formatSnapshotDate } from '@/lib/format';
import mockJson from '@/mock/industries.json';
import type { IndustriesPayload } from '@/lib/types';

const payload = mockJson as IndustriesPayload;

/** 把一张表的每一行读成字符串数组（含 thead / tbody / tfoot）。 */
function readTable(testId: string): string[][] {
  const container = screen.getByTestId(testId);
  const table = container.querySelector('table');
  if (!table) throw new Error(`${testId} 内没有 table`);
  return Array.from(table.querySelectorAll('tr')).map((tr) =>
    Array.from(tr.children).map((cell) => (cell.textContent ?? '').replace(/\s+/g, ' ').trim()),
  );
}

describe('有数据时的 /industries 页面', () => {
  it('三张图表卡片都在，且每张卡片各有一张数据表', () => {
    render(<IndustriesScreen payload={payload} />);
    expect(screen.getByTestId('card-industry-share')).toBeInTheDocument();
    expect(screen.getByTestId('card-member-count')).toBeInTheDocument();
    expect(screen.getByTestId('card-member-trend')).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(3);
    expect(screen.getAllByRole('table')).toHaveLength(3);
  });

  it('表 1 的每一行数字与 mock 数据逐项一致（含合计行）', () => {
    render(<IndustriesScreen payload={payload} />);
    const rows = readTable('table-industry-share');
    expect(rows[0]).toEqual(['产业方向', '会员企业数（家）', '占比']);
    payload.industries.forEach((item, index) => {
      expect(rows[index + 1]).toEqual([
        item.name,
        formatCount(item.memberCount),
        formatPct(item.sharePct),
      ]);
    });
    expect(rows.at(-1)).toEqual(['合计', formatCount(payload.totalMembers), '100.00%']);
  });

  it('表 2 逐行给出排名与会员企业数，顺序与 mock 降序一致', () => {
    render(<IndustriesScreen payload={payload} />);
    const rows = readTable('table-member-count');
    expect(rows[0]).toEqual(['排名', '产业方向', '会员企业数（家）']);
    payload.industries.forEach((item, index) => {
      expect(rows[index + 1]).toEqual([String(index + 1), item.name, formatCount(item.memberCount)]);
    });
    expect(rows).toHaveLength(payload.industries.length + 1);
  });

  it('表 3 逐月给出新增与累计，末行等于总数', () => {
    render(<IndustriesScreen payload={payload} />);
    const rows = readTable('table-member-trend');
    expect(rows[0]).toEqual(['统计月份', '当月新增（家）', '累计会员企业（家）']);
    expect(rows).toHaveLength(payload.trend.length + 2);
    payload.trend.forEach((point, index) => {
      expect(rows[index + 1]).toEqual([
        point.month,
        formatCount(point.newMembers),
        formatCount(point.totalMembers),
      ]);
    });
    expect(rows.at(-1)).toEqual(['近 12 个月合计', '29', '100']);
  });

  it('表格数字合计与图表口径自洽：占比合计 100.00%，企业数合计 100', () => {
    render(<IndustriesScreen payload={payload} />);
    const rows = readTable('table-industry-share');
    const counts = rows.slice(1, -1).map((row) => Number(row[1].replace(/,/g, '')));
    expect(counts.reduce((acc, value) => acc + value, 0)).toBe(payload.totalMembers);
    const shareSum = rows
      .slice(1, -1)
      .map((row) => Number(row[2].replace('%', '')))
      .reduce((acc, value) => acc + value, 0);
    expect(Number(shareSum.toFixed(2))).toBe(100);
  });

  it('概览条给出总数、方向数与近 12 个月净增', () => {
    render(<IndustriesScreen payload={payload} />);
    const strip = screen.getByTestId('stat-strip');
    expect(strip.textContent).toContain('100');
    expect(strip.textContent).toContain('6');
    expect(strip.textContent).toContain('+29');
    expect(strip.textContent).toContain('近 12 个月净增');
  });

  it('页面底部展示接口返回的口径说明与快照日期', () => {
    render(<IndustriesScreen payload={payload} />);
    const footer = screen.getByTestId('snapshot-footer');
    expect(footer).toBeInTheDocument();
    expect(screen.getByTestId('caliber-note').textContent).toBe(payload.caliberNote);
    expect(screen.getByTestId('snapshot-date')).toHaveTextContent(
      formatSnapshotDate(payload.snapshotDate),
    );
    expect(footer.textContent).toContain('数据来源');
  });

  it('不出现空状态文案', () => {
    render(<IndustriesScreen payload={payload} />);
    expect(screen.queryByText('统计数据更新中')).not.toBeInTheDocument();
  });
});
