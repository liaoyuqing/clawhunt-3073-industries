import type { Metadata } from 'next';
import IndustriesScreen from '@/components/IndustriesScreen';
import { fetchIndustries } from '@/lib/industries-api';

/**
 * 同一页面组件的"快照未生成"静态分支：mock 接口返回 null，
 * 用于验收「data 为 null 时显示统计数据更新中」并留存截图。
 */
export const revalidate = 86400;
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: '产业方向统计 · 统计数据更新中',
  description: '会员数据快照尚未生成时的页面状态。',
  robots: { index: false, follow: false },
};

export default async function IndustriesEmptyPage() {
  const payload = await fetchIndustries({ state: 'empty' });
  return <IndustriesScreen payload={payload} />;
}
