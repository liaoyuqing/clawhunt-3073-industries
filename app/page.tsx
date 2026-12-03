import Link from 'next/link';

export const dynamic = 'force-static';

export default function HomePage() {
  return (
    <main className="page">
      <header className="page-head">
        <p className="page-eyebrow">会员空间平台</p>
        <h1 className="page-title">官网与入会申请</h1>
        <p className="page-lead">本仓库交付其中的产业方向统计页（/industries）。</p>
      </header>
      <p>
        <Link className="home-link" href="/industries">
          进入产业方向统计页
        </Link>
      </p>
    </main>
  );
}
