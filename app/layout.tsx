import type { Metadata } from 'next';
import 'tdesign-react/es/style/index.css';
import './globals.css';
import { tokenCssVariables } from '@/lib/tokens';

export const metadata: Metadata = {
  title: '产业方向统计 · 会员空间平台',
  description:
    '按产业方向查看会员企业占比、数量与近 12 个月增长趋势，图表下方提供数字一致的等价数据表。',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const css = `:root {\n${tokenCssVariables()}}`;
  return (
    <html lang="zh-CN">
      <head>
        {/* 设计令牌在服务端渲染成 CSS 变量，页面样式与图表共用一个来源。 */}
        <style id="design-tokens" dangerouslySetInnerHTML={{ __html: css }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
