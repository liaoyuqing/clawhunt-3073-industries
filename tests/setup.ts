import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

/**
 * jsdom 没有 ResizeObserver / canvas，图表在单测里不需要真的画出来：
 * 这里用轻量替身接管 echarts/core，测试只关心"传给 ECharts 的 option 是什么"。
 */
class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}

if (!('ResizeObserver' in globalThis)) {
  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

vi.mock('echarts/core', () => {
  const init = vi.fn(() => {
    const chart = {
      setOption: vi.fn(),
      resize: vi.fn(),
      dispose: vi.fn(),
    };
    (globalThis as unknown as { __echartsChart?: typeof chart }).__echartsChart = chart;
    return chart;
  });
  return { init, use: vi.fn() };
});

afterEach(() => {
  cleanup();
});
