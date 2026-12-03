import { NextResponse } from 'next/server';
import { getMockPayload } from '@/lib/industries-api';

/**
 * mock 接口端点：静态生成，响应结构与后端 GET /v1/industries 一致。
 * 真实对接时把这个路由换成后端地址，页面侧只改 lib/industries-api.ts。
 */
export const revalidate = 86400;
export const dynamic = 'force-static';

export function GET() {
  return NextResponse.json({ code: 0, message: 'ok', data: getMockPayload() });
}
