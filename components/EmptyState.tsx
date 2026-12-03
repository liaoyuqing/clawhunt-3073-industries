import { Skeleton } from 'tdesign-react';

/**
 * data 为 null 时的空数据视图：只保留页面骨架与一句明确的状态说明，
 * 不做任何数字兜底，避免出现"0 家"这类误导。
 */
export default function EmptyState() {
  return (
    <section className="empty-state" role="status" aria-live="polite" data-testid="industries-empty">
      <div className="empty-visual" aria-hidden="true">
        <Skeleton theme="text" rowCol={[1, 1, 1, 1]} animation="gradient" />
      </div>
      <h2 className="empty-title">统计数据更新中</h2>
      <p className="empty-desc">
        会员数据中台正在汇总最新快照，完成后本页自动展示各产业方向的占比、会员企业数与近 12 个月趋势。
      </p>
      <p className="empty-hint">快照每日 02:00 刷新一次；若长时间停留在当前状态，请联系平台管理员核对数据任务。</p>
    </section>
  );
}
