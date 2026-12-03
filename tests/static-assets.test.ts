import { describe, expect, it } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

// vitest 从仓库根目录启动（RUN 行会打印根路径），直接用 cwd 定位仓库根。
const repoRoot = process.cwd();

function walk(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const sourceFiles = [
  ...walk(join(repoRoot, 'app')),
  ...walk(join(repoRoot, 'components')),
  ...walk(join(repoRoot, 'lib')),
  ...walk(join(repoRoot, 'mock')),
].filter((file) => /\.(tsx?|json|css|mjs)$/.test(file) && !file.endsWith('.next'));

describe('第三方资源边界', () => {
  it('页面源码里没有任何 http(s) 外链，图表脚本只可能来自本站', () => {
    const offenders = sourceFiles.filter((file) => /https?:\/\//.test(readFileSync(file, 'utf8')));
    expect(offenders).toEqual([]);
  });

  it('不使用运行时字体/图片远程优化，构建与运行都不需要外部域名', () => {
    const config = readFileSync(join(repoRoot, 'next.config.mjs'), 'utf8');
    expect(config).not.toMatch(/remotePatterns|domains\s*:/);
    expect(config).toContain('unoptimized: true');
  });

  it('依赖清单只含渲染与打包所需包，没有任何埋点/上报 SDK', () => {
    const pkg = JSON.parse(readFileSync(join(repoRoot, 'package.json'), 'utf8')) as {
      dependencies: Record<string, string>;
      devDependencies: Record<string, string>;
    };
    expect(Object.keys(pkg.dependencies).sort()).toEqual([
      'echarts',
      'next',
      'react',
      'react-dom',
      'tdesign-react',
    ]);
    const banned = /analytics|sentry|segment|mixpanel|hotjar|gtag|googletag|baidu|umeng|amplitude/i;
    const all = [...Object.keys(pkg.dependencies), ...Object.keys(pkg.devDependencies)];
    expect(all.filter((name) => banned.test(name))).toEqual([]);
  });

  it('mock 数据是虚构的：没有邮箱、手机号等个人信息', () => {
    const mock = readFileSync(join(repoRoot, 'mock/industries.json'), 'utf8');
    expect(mock).not.toMatch(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/);
    expect(mock).not.toMatch(/\b1[3-9]\d{9}\b/);
  });
});

describe('静态生成与再验证配置', () => {
  it('/industries 声明 revalidate = 86400 且强制静态', () => {
    const page = readFileSync(join(repoRoot, 'app/industries/page.tsx'), 'utf8');
    expect(page).toContain('export const revalidate = 86400;');
    expect(page).toContain("export const dynamic = 'force-static';");
  });

  it('无数据分支同样静态生成，并与有数据分支共用同一页面组件', () => {
    const emptyPage = readFileSync(join(repoRoot, 'app/industries/empty/page.tsx'), 'utf8');
    expect(emptyPage).toContain('export const revalidate = 86400;');
    expect(emptyPage).toContain("fetchIndustries({ state: 'empty' })");
    expect(emptyPage).toContain("from '@/components/IndustriesScreen'");
  });

  it('mock 接口路由也可静态生成，返回同一份契约', () => {
    const route = readFileSync(join(repoRoot, 'app/api/industries/route.ts'), 'utf8');
    expect(route).toContain('getMockPayload');
    expect(route).toContain('export const revalidate = 86400;');
  });
});
