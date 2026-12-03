import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  productionBrowserSourceMaps: false,
  eslint: { ignoreDuringBuilds: true },
  // 上层目录还有别的 lockfile，显式声明追踪根，避免 Next 去掉到工作区之外。
  outputFileTracingRoot: fileURLToPath(new URL('.', import.meta.url)),
  // 站点不引用任何远端图片/字体/脚本，全部资源随应用本地打包。
  images: { unoptimized: true },
};

export default nextConfig;
