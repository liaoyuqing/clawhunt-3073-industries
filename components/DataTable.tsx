import type { ReactNode } from 'react';

export interface DataTableColumn<Row> {
  key: string;
  header: string;
  align?: 'left' | 'right';
  render: (row: Row) => ReactNode;
}

export interface DataTableProps<Row> {
  /** 同时作为表格容器的 data-testid 与图表 aria-describedby 的目标。 */
  id: string;
  /** 表格标题，屏幕阅读器读到表格时先读它。 */
  caption: string;
  columns: Array<DataTableColumn<Row>>;
  rows: Row[];
  rowKey: (row: Row) => string;
  /** 合计行；不给则不渲染 tfoot。 */
  footer?: { label: string; cells: ReactNode[] };
}

/**
 * 与图表等价的语义化数据表：
 * caption + th[scope] 让屏幕阅读器按行列读数字，图表加载失败时它就是兜底。
 * 列宽与数字对齐用 CSS 处理，数字列右对齐并使用等宽数字。
 */
export default function DataTable<Row>({
  id,
  caption,
  columns,
  rows,
  rowKey,
  footer,
}: DataTableProps<Row>) {
  return (
    <div className="data-table" data-testid={id} data-chart-table={id}>
      <table>
        <caption>{caption}</caption>
        <thead>
          <tr>
            {columns.map((column, index) => (
              <th
                key={column.key}
                scope="col"
                className={index > 0 ? 'num' : undefined}
              >
                {column.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((column, index) =>
                index === 0 ? (
                  <th key={column.key} scope="row">
                    {column.render(row)}
                  </th>
                ) : (
                  <td key={column.key} className={column.align === 'left' ? undefined : 'num'}>
                    {column.render(row)}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
        {footer ? (
          <tfoot>
            <tr>
              <th scope="row">{footer.label}</th>
              {footer.cells.map((cell, index) => (
                <td key={index} className="num">
                  {cell}
                </td>
              ))}
            </tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}
