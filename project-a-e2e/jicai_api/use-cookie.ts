/**
 * 接口自动化使用Token示例
 */

import * as fs from 'fs';
import * as path from 'path';
import { getPlatformTokens } from './get-cookie';

const COOKIE_FILE = path.join(__dirname, '../cookies/cookies.json');

interface TokenData {
  timestamp: string;
  platform: string;
  url: string;
  accessToken: string;
}

/**
 * 从文件读取Token数据
 */
function loadTokenData(): TokenData | null {
  if (!fs.existsSync(COOKIE_FILE)) {
    console.error('Token文件不存在，请先运行 npm run get-cookie');
    return null;
  }

  const content = fs.readFileSync(COOKIE_FILE, 'utf-8');
  return JSON.parse(content);
}

/**
 * 获取AccessToken
 */
export function getAccessToken(): string {
  const data = loadTokenData();
  return data?.accessToken || '';
}

/**
 * 获取完整的请求头（仅包含accesstoken和Content-Type）
 */
export function getHeaders(customHeaders: Record<string, string> = {}): Record<string, string> {
  const data = loadTokenData();
  return {
    'Content-Type': 'application/json',
    accesstoken: data?.accessToken || '',
    ...customHeaders,
  };
}

/**
 * 检查Token是否存在
 */
export function hasValidToken(): boolean {
  const token = getAccessToken();
  return token.length > 0;
}

/**
 * 重新获取Token
 */
export async function refreshToken(): Promise<string> {
  console.log('正在重新获取Token...');
  const tokenData = await getPlatformTokens();
  if (tokenData) {
    // 保存到文件
    const dir = path.dirname(COOKIE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(COOKIE_FILE, JSON.stringify(tokenData, null, 2), 'utf-8');
    console.log('Token已刷新:', tokenData.accessToken);
    return tokenData.accessToken;
  }
  throw new Error('刷新Token失败');
}

/**
 * 检查响应是否表示Token无效
 */
export function isTokenInvalid(response: { code?: number | string; message?: string; msg?: string }): boolean {
  const msg = response.message || response.msg || '';
  return msg.includes('无效的accessToken') || msg.includes('无效的token');
}

// ========== 使用示例 ==========

/**
 * 带自动刷新Token的请求封装
 * 如果返回"无效的accessToken"，自动刷新Token后重试一次
 */
export async function fetchWithRefresh(
  url: string,
  options: RequestInit = {}
): Promise<Response> {
  let headers = getHeaders(options.headers as Record<string, string>);
  let response = await fetch(url, { ...options, headers });

  // 检查是否需要刷新Token
  try {
    const clonedResponse = response.clone();
    const data = await clonedResponse.json();
    if (isTokenInvalid(data)) {
      console.log('Token无效，正在刷新...');
      await refreshToken();
      headers = getHeaders(options.headers as Record<string, string>);
      response = await fetch(url, { ...options, headers });
    }
  } catch {
    // 响应不是JSON，忽略
  }

  return response;
}

async function exampleWithFetch() {
  const response = await fetchWithRefresh('https://open-gateway-out-test.belle.cn/scs-cpp-web/operatorUser/current');
  const data = await response.json();
  console.log('响应数据:', JSON.stringify(data, null, 2));
}

// 运行示例
if (require.main === module) {
  (async () => {
    console.log('=== Token使用示例 ===\n');
    console.log('AccessToken:', getAccessToken());
    console.log('\n完整请求头:');
    console.log(JSON.stringify(getHeaders(), null, 2));
    console.log('\n测试 fetchWithRefresh...');
    await exampleWithFetch();
  })();
}
