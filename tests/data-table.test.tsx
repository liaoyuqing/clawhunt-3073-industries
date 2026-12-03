import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import DataTable from '@/components/DataTable';

interface Row {
  id: string;
  name: string;
  count: number;
}

const rows: Row[] = [
  { id: 'a', name: '甲方向', count: 12 },
  { id: 'b', name: '乙方向', count: 8 },
];

describe('等价数据表组件', () => {
  it('渲染 caption，并给表头加 scope=col、首列加 scope=row', () => {
    render(
      <DataTable
        id="table-demo"
        caption="表 A · 演示数据"
        columns={[
          { key: 'name', header: '产业方向', align: 'left', render: (row: Row) => row.name },
          { key: 'count', header: '会员企业数（家）', render: (row: Row) => String(row.count) },
        ]}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );

    expect(screen.getByText('表 A · 演示数据')).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();
    expect(within(table).getAllByRole('columnheader').map((th) => th.textContent)).toEqual([
      '产业方向',
      '会员企业数（家）',
    ]);
    expect(within(table).getAllByRole('rowheader').map((th) => th.textContent)).toEqual([
      '甲方向',
      '乙方向',
    ]);
    expect(within(table).getAllByRole('cell').map((td) => td.textContent)).toEqual(['12', '8']);
  });

  it('数字列右对齐（.num），首列不加', () => {
    render(
      <DataTable
        id="table-demo2"
        caption="表 B"
        columns={[
          { key: 'name', header: '名称', align: 'left', render: (row: Row) => row.name },
          { key: 'count', header: '数量', render: (row: Row) => String(row.count) },
        ]}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );
    const table = screen.getByRole('table');
    const cells = within(table).getAllByRole('cell');
    expect(cells.every((cell) => cell.className.includes('num'))).toBe(true);
    expect(within(table).getAllByRole('rowheader')[0].className).not.toContain('num');
  });

  it('传 footer 时渲染合计行，不传则不渲染 tfoot', () => {
    const { rerender } = render(
      <DataTable
        id="table-demo3"
        caption="表 C"
        columns={[
          { key: 'name', header: '名称', align: 'left', render: (row: Row) => row.name },
          { key: 'count', header: '数量', render: (row: Row) => String(row.count) },
        ]}
        rows={rows}
        rowKey={(row) => row.id}
        footer={{ label: '合计', cells: ['20'] }}
      />,
    );
    expect(screen.getByText('合计')).toBeInTheDocument();
    expect(screen.getByText('20')).toBeInTheDocument();

    rerender(
      <DataTable
        id="table-demo3"
        caption="表 C"
        columns={[
          { key: 'name', header: '名称', align: 'left', render: (row: Row) => row.name },
          { key: 'count', header: '数量', render: (row: Row) => String(row.count) },
        ]}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.queryByText('合计')).not.toBeInTheDocument();
  });

  it('容器带 data-chart-table 标记，便于与图表建立关联', () => {
    render(
      <DataTable
        id="table-demo4"
        caption="表 D"
        columns={[{ key: 'name', header: '名称', align: 'left', render: (row: Row) => row.name }]}
        rows={rows}
        rowKey={(row) => row.id}
      />,
    );
    expect(screen.getByTestId('table-demo4')).toHaveAttribute('data-chart-table', 'table-demo4');
  });
});
