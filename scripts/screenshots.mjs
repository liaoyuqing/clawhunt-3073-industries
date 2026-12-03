import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { chromium } from 'playwright';

/**
 * 截图取证脚本：只在本地起 next start，用 Playwright 抓页面与请求清单。
 * 产物：docs/evidence/*.png、docs/evidence/network-requests.json、docs/checks/http-headers.txt
 */

const PORT = Number(process.env.SHOT_PORT ?? 4310);
const BASE = `http://127.0.0.1:${PORT}`;
const ROOT = process.cwd();
const EVIDENCE = join(ROOT, 'docs', 'evidence');
const CHECKS = join(ROOT, 'docs', 'checks');

if (!existsSync(join(ROOT, '.next'))) {
  console.error('缺少 .next 构建产物，请先执行 npm run build');
  process.exit(1);
}

mkdirSync(EVIDENCE, { recursive: true });
mkdirSync(CHECKS, { recursive: true });

function startServer() {
  const child = spawn('npx', ['next', 'start', '-p', String(PORT)], {
    cwd: ROOT,
    shell: true,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  child.stdout.on('data', (chunk) => process.stdout.write(`[next] ${chunk}`));
  child.stderr.on('data', (chunk) => process.stderr.write(`[next] ${chunk}`));
  return child;
}

async function waitForServer(timeoutMs = 90000) {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    try {
      const response = await fetch(BASE + '/industries');
      if (response.ok) return response;
    } catch {
      // 服务还没起来，继续等
    }
    await delay(500);
  }
  throw new Error('next start 在 90 秒内没有就绪');
}

function hostOf(url) {
  return new URL(url).host;
}

const server = startServer();
let exitCode = 0;

try {
  const response = await waitForServer();
  const headers = [
    'GET /industries',
    `status: ${response.status}`,
    `cache-control: ${response.headers.get('cache-control') ?? '(none)'}`,
    `content-type: ${response.headers.get('content-type') ?? '(none)'}`,
    `x-powered-by: ${response.headers.get('x-powered-by') ?? '(absent)'}`,
    '',
  ].join('\n');
  writeFileSync(join(CHECKS, 'http-headers.txt'), headers, 'utf8');

  const browser = await chromium.launch();
  const records = [];

  const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await context.newPage();
  page.on('request', (request) => {
    records.push({ url: request.url(), type: request.resourceType(), host: hostOf(request.url()) });
  });

  await page.goto(BASE + '/industries', { waitUntil: 'networkidle' });
  await page.waitForSelector('[data-testid="table-member-trend"]');
  await page.screenshot({ path: join(EVIDENCE, '01-industries-desktop.png'), fullPage: true });

  const hosts = [...new Set(records.map((item) => item.host))];
  const external = records.filter((item) => item.host !== hostOf(BASE));

  writeFileSync(
    join(EVIDENCE, 'network-requests.json'),
    JSON.stringify(
      {
        page: '/industries',
        capturedAt: new Date().toISOString(),
        totalRequests: records.length,
        hosts,
        externalRequests: external,
        requests: records,
      },
      null,
      2,
    ) + '\n',
    'utf8',
  );

  if (external.length > 0) {
    console.error('发现站外请求：', external);
    exitCode = 1;
  }
  if (hosts.length !== 1) {
    console.error('请求落在多个 Host 上：', hosts);
    exitCode = 1;
  }

  // 取证叠加层：把 Playwright 捕获的请求清单贴到页面上再截图，便于人工核对没有第三方域名。
  await page.evaluate((payload) => {
    const panel = document.createElement('aside');
    panel.id = 'network-evidence';
    panel.style.cssText = [
      'position:fixed', 'top:0', 'right:0', 'width:660px', 'height:100vh', 'z-index:2147483647',
      'background:#0e1726', 'color:#d7e3f4', 'font:11px/1.55 ui-monospace,Consolas,monospace',
      'padding:16px 18px', 'box-sizing:border-box', 'overflow:hidden',
      'box-shadow:-12px 0 32px rgba(0,0,0,.35)',
    ].join(';');
    const rows = payload.requests
      .map((item) => `<li style="display:flex;gap:8px"><span style="color:#7fb2e5;width:52px;flex:none">${item.type}</span><span style="color:#8ea3bd;width:120px;flex:none;overflow:hidden;text-overflow:ellipsis">${item.host}</span><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${item.url.replace(/^https?:\/\/[^/]+/, '')}</span></li>`)
      .join('');
    panel.innerHTML = `
      <div style="font-size:13px;font-weight:600;color:#fff;margin-bottom:4px">Playwright 捕获的页面请求（取证叠加层，不属于页面本身）</div>
      <div style="margin-bottom:10px;color:#8ea3bd">${payload.totalRequests} 个请求 · Host 集合：${payload.hosts.join(', ')} · 站外请求：${payload.externalRequests.length}</div>
      <ul style="margin:0;padding:0;list-style:none">${rows}</ul>
    `;
    document.body.appendChild(panel);
  }, JSON.parse(JSON.stringify({ totalRequests: records.length, hosts, externalRequests: external, requests: records })));

  await page.screenshot({ path: join(EVIDENCE, '04-network-same-origin.png'), fullPage: false });

  const emptyPage = await context.newPage();
  await emptyPage.goto(BASE + '/industries/empty', { waitUntil: 'networkidle' });
  await emptyPage.waitForSelector('[data-testid="industries-empty"]');
  await emptyPage.screenshot({ path: join(EVIDENCE, '02-industries-empty.png'), fullPage: true });

  const mobileContext = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
  });
  const mobilePage = await mobileContext.newPage();
  await mobilePage.goto(BASE + '/industries', { waitUntil: 'networkidle' });
  await mobilePage.waitForSelector('[data-testid="table-member-trend"]');
  await mobilePage.screenshot({ path: join(EVIDENCE, '03-industries-mobile.png'), fullPage: true });

  await browser.close();
  console.log(`截图完成：${EVIDENCE}`);
} catch (error) {
  console.error('截图失败：', error);
  exitCode = 1;
} finally {
  server.kill('SIGTERM');
}

process.exit(exitCode);
