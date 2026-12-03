import type { Metadata } from 'next';
import IndustriesScreen from '@/components/IndustriesScreen';
import { fetchIndustries } from '@/lib/industries-api';

/**
 * 静态生成 + 每 86400 秒（24 小时）后台再验证一次。
 * 页面不含任何动态 API，构建时即产出完整 HTML（含三张数据表的全部数字）。
 */
export const revalidate = 86400;
export const dynamic = 'force-static';

export const metadata: Metadata = {
  title: '产业方向统计 · 会员空间平台',
  description: '各产业方向会员企业占比、数量与近 12 个月趋势，图表与数据表数字一致。',
};

export default async function IndustriesPage() {
  const payload = await fetchIndustries({ state: 'ready' });
  return <IndustriesScreen payload={payload} />;
}
