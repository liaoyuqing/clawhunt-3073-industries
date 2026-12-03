import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import IndustriesScreen from '@/components/IndustriesScreen';

describe('data 为 null 时的 /industries 页面', () => {
  it('显示「统计数据更新中」', () => {
    render(<IndustriesScreen payload={null} />);
    expect(screen.getByText('统计数据更新中')).toBeInTheDocument();
  });

  it('空状态作为 live region，状态变化可被读出', () => {
    render(<IndustriesScreen payload={null} />);
    const region = screen.getByTestId('industries-empty');
    expect(region).toHaveAttribute('role', 'status');
    expect(region).toHaveAttribute('aria-live', 'polite');
  });

  it('不渲染任何图表与数据表，也不编造 0 值', () => {
    render(<IndustriesScreen payload={null} />);
    expect(screen.queryAllByRole('img')).toHaveLength(0);
    expect(screen.queryAllByRole('table')).toHaveLength(0);
    expect(screen.queryByTestId('stat-strip')).not.toBeInTheDocument();
    expect(screen.queryByText('0')).not.toBeInTheDocument();
  });

  it('无数据时不展示口径页脚（快照还没生成）', () => {
    render(<IndustriesScreen payload={null} />);
    expect(screen.queryByTestId('snapshot-footer')).not.toBeInTheDocument();
  });

  it('页头仍在，说明这是同一个页面的状态分支', () => {
    render(<IndustriesScreen payload={null} />);
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('产业方向统计');
  });
});
