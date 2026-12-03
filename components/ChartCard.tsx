import type { ReactNode } from 'react';
import { Card } from 'tdesign-react';

export interface ChartCardProps {
  id: string;
  index: number;
  title: string;
  hint: string;
  /** 图表区（含图表与中心标注）。 */
  chart: ReactNode;
  /** 与图表等价的数据表。 */
  table: ReactNode;
  wide?: boolean;
}

/**
 * 单张图表卡片：标题 + 图 + 表，表永远在图的下面。
 * 外层用 section 承载 data-testid 与 aria-labelledby（TDesign Card 不透传自定义属性）。
 */
export default function ChartCard({ id, index, title, hint, chart, table, wide }: ChartCardProps) {
  return (
    <section
      className={wide ? 'chart-slot chart-slot--wide' : 'chart-slot'}
      data-testid={`card-${id}`}
      aria-labelledby={`${id}-title`}
    >
      <Card
        bordered={false}
        className="chart-card"
        header={
          <div className="chart-head">
            <span className="chart-index" aria-hidden="true">
              {index}
            </span>
            <div className="chart-heading">
              <h2 className="chart-title" id={`${id}-title`}>
                {title}
              </h2>
              <p className="chart-hint">{hint}</p>
            </div>
          </div>
        }
      >
        <div className="chart-stack">
          {chart}
          {table}
        </div>
      </Card>
    </section>
  );
}
