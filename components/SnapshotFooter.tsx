import { Tag } from 'tdesign-react';
import { formatCount, formatSnapshotDate } from '@/lib/format';
import type { IndustriesPayload } from '@/lib/types';

export interface SnapshotFooterProps {
  payload: IndustriesPayload;
}

/** 页面底部：接口返回的口径说明 + 快照日期。 */
export default function SnapshotFooter({ payload }: SnapshotFooterProps) {
  const snapshotText = formatSnapshotDate(payload.snapshotDate);
  return (
    <footer className="page-foot" data-testid="snapshot-footer">
      <div className="foot-head">
        <h2 className="foot-title">数据口径与快照</h2>
        <Tag theme="primary" variant="light" size="small">
          {snapshotText}
        </Tag>
      </div>
      <p className="caliber" data-testid="caliber-note">
        {payload.caliberNote}
      </p>
      <dl className="foot-meta">
        <div className="foot-item">
          <dt>快照日期</dt>
          <dd data-testid="snapshot-date">{snapshotText}</dd>
        </div>
        <div className="foot-item">
          <dt>会员企业总数</dt>
          <dd>{formatCount(payload.totalMembers)} 家</dd>
        </div>
        <div className="foot-item">
          <dt>产业方向</dt>
          <dd>{payload.industries.length} 个</dd>
        </div>
        <div className="foot-item">
          <dt>数据来源</dt>
          <dd>会员数据中台 T+1 汇总（本页为 mock 快照）</dd>
        </div>
      </dl>
    </footer>
  );
}
