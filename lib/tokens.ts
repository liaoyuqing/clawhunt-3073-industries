/**
 * 设计令牌：颜色、间距、圆角、字体与图表几何参数的唯一来源。
 * 页面 CSS 变量与 ECharts 主题都由本文件派生，避免样式与图表配色两处维护。
 */

export const INDUSTRY_COLOR_KEYS = [
  'industry-1',
  'industry-2',
  'industry-3',
  'industry-4',
  'industry-5',
  'industry-6',
] as const;

export type IndustryColorKey = (typeof INDUSTRY_COLOR_KEYS)[number];

export const designTokens = {
  color: {
    pageBg: '#f3f5f8',
    surface: '#ffffff',
    surfaceMuted: '#f7f9fb',
    textPrimary: '#1b2430',
    textSecondary: '#5b6675',
    textMuted: '#7c8798',
    border: '#e2e6ec',
    borderStrong: '#ccd4de',
    brand: '#0f5f9e',
    brandSoft: '#e8f1f9',
    accentWarm: '#b25b2a',
    focusRing: '#0f5f9e',
    industry: {
      'industry-1': '#123f6d',
      'industry-2': '#f2c94c',
      'industry-3': '#3b2f6b',
      'industry-4': '#d9e2ec',
      'industry-5': '#1f6f4a',
      'industry-6': '#e8c9a0',
    } satisfies Record<IndustryColorKey, string>,
  },
  space: {
    xs: '4px',
    sm: '8px',
    md: '16px',
    lg: '24px',
    xl: '40px',
  },
  radius: {
    sm: '6px',
    md: '12px',
    lg: '16px',
  },
  font: {
    sans: [
      '"Segoe UI"',
      '"Microsoft YaHei"',
      '"PingFang SC"',
      '"Hiragino Sans GB"',
      'system-ui',
      'sans-serif',
    ].join(', '),
    mono: 'ui-monospace, "SFMono-Regular", "Cascadia Mono", Consolas, monospace',
  },
  chart: {
    donutInnerRadius: '46%',
    donutOuterRadius: '72%',
    donutCenter: ['50%', '52%'] as [string, string],
    barMaxWidth: 20,
    lineWidth: 2.5,
  },
} as const;

/** 产业方向配色，顺序即环形图扇区的相邻顺序。 */
export const industryPalette: string[] = INDUSTRY_COLOR_KEYS.map(
  (key) => designTokens.color.industry[key],
);

export function industryColorOf(key: IndustryColorKey): string {
  return designTokens.color.industry[key];
}

function kebab(raw: string): string {
  return raw.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
}

/**
 * 把设计令牌展开成 CSS 自定义属性，注入到文档根节点。
 * 页面样式只消费变量，不写死色值。
 */
export function tokenCssVariables(): string {
  const lines: string[] = [];
  const push = (name: string, value: string) => lines.push(`  --${name}: ${value};`);

  lines.push('  /* color */');
  for (const [key, value] of Object.entries(designTokens.color)) {
    if (key === 'industry') continue;
    push(`color-${kebab(key)}`, value as string);
  }
  for (const key of INDUSTRY_COLOR_KEYS) {
    push(`color-${key}`, designTokens.color.industry[key]);
  }
  lines.push('  /* space */');
  for (const [key, value] of Object.entries(designTokens.space)) push(`space-${key}`, value);
  lines.push('  /* radius */');
  for (const [key, value] of Object.entries(designTokens.radius)) push(`radius-${key}`, value);
  lines.push(`  --font-sans: ${designTokens.font.sans};`);
  lines.push(`  --font-mono: ${designTokens.font.mono};`);

  return `${lines.join('\n')}\n`;
}
