import { chromium } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

// 配置
const CONFIG = {
  baseURL: 'https://123-test.belle.cn/',
  username: '251099854',
  password: 'A123456',
  cookieOutputPath: path.join(__dirname, '../cookies/cookies.json'),
  headless: false,
};

interface TokenOutput {
  timestamp: string;
  platform: string;
  url: string;
  accessToken: string;
}

async function getPlatformTokens(): Promise<TokenOutput | null> {
  let browser;
  let context;

  try {
    console.log('启动浏览器...');
    browser = await chromium.launch({
      headless: CONFIG.headless,
    });

    context = await browser.newContext({
      locale: 'zh-CN',
    });

    const page = await context.newPage();

    // 用于捕获accesstoken
    let capturedAccessToken = '';
    const capturedTokens: { url: string; token: string }[] = [];

    // 监听所有请求，捕获accesstoken
    page.on('request', request => {
      const accessToken = request.headers()['accesstoken'];
      if (accessToken) {
        if (!capturedAccessToken) {
          capturedAccessToken = accessToken;
        }
        capturedTokens.push({ url: request.url(), token: accessToken });
        console.log(`请求捕获: ${request.url().substring(0, 60)}... -> accesstoken: ${accessToken}`);
      }
    });

    // 监听响应头中的accesstoken
    page.on('response', response => {
      const accessToken = response.headers()['accesstoken'];
      if (accessToken && !capturedAccessToken) {
        capturedAccessToken = accessToken;
        console.log('从响应头捕获到 accesstoken:', accessToken);
      }
    });

    // 登录流程
    console.log('正在访问登录页面...');
    await page.goto(CONFIG.baseURL);
    await page.waitForLoadState('networkidle');

    console.log('正在登录...');
    await page.locator('#username').fill(CONFIG.username);
    await page.locator('#password').fill(CONFIG.password);
    await page.locator('#submit_name_password').click();

    // 等待登录完成
    await page.waitForLoadState('networkidle');
    console.log('登录成功');

    // 点击集中采购平台，等待新页面打开
    console.log('正在打开集中采购平台...');
    const [newPage] = await Promise.all([
      context.waitForEvent('page'),
      page.getByRole('listitem').filter({ hasText: '集中采购平台' }).first().click(),
    ]);

    // 在新页面上也监听请求
    newPage.on('request', request => {
      const accessToken = request.headers()['accesstoken'];
      if (accessToken) {
        if (!capturedAccessToken) {
          capturedAccessToken = accessToken;
        }
        capturedTokens.push({ url: request.url(), token: accessToken });
        console.log(`新页面请求: ${request.url().substring(0, 60)}... -> accesstoken: ${accessToken}`);
      }
    });

    console.log('等待页面加载和API请求...');
    await newPage.waitForLoadState('networkidle');
    const platformUrl = newPage.url();
    console.log('集中采购平台已打开:', platformUrl);

    // 等待更多API请求
    await newPage.waitForTimeout(3000);

    // 如果还没捕获到token，尝试从 sessionStorage 中获取
    if (!capturedAccessToken) {
      const sessionStorageData = await newPage.evaluate(() => {
        const data: Record<string, string> = {};
        for (let i = 0; i < sessionStorage.length; i++) {
          const key = sessionStorage.key(i);
          if (key) {
            data[key] = sessionStorage.getItem(key) || '';
          }
        }
        return data;
      });

      if (sessionStorageData['_BMC_AUTH_DD_SSO_']) {
        try {
          const authData = JSON.parse(sessionStorageData['_BMC_AUTH_DD_SSO_']);
          console.log('\n解析 _BMC_AUTH_DD_SSO_:', JSON.stringify(authData, null, 2));
          if (authData.accessToken || authData.access_token || authData.token) {
            capturedAccessToken = authData.accessToken || authData.access_token || authData.token;
          }
        } catch (e) {
          console.log('解析 _BMC_AUTH_DD_SSO_ 失败');
        }
      }
    }

    const result: TokenOutput = {
      timestamp: new Date().toISOString(),
      platform: '集中采购平台',
      url: platformUrl,
      accessToken: capturedAccessToken,
    };

    console.log('\n========== 最终结果 ==========');
    console.log('AccessToken:', capturedAccessToken || '未获取到');
    console.log('捕获到的Token请求数:', capturedTokens.length);
    console.log('================================\n');

    return result;

  } catch (error) {
    console.error('获取Token失败:', error);
    return null;
  } finally {
    if (browser) {
      await browser.close();
    }
  }
}

function saveTokens(tokenData: TokenOutput): void {
  const dir = path.dirname(CONFIG.cookieOutputPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  fs.writeFileSync(CONFIG.cookieOutputPath, JSON.stringify(tokenData, null, 2), 'utf-8');
  console.log('Token已保存到:', CONFIG.cookieOutputPath);
}

// 导出
export { getPlatformTokens, saveTokens, TokenOutput, CONFIG };

// 直接运行
if (require.main === module) {
  (async () => {
    const tokenData = await getPlatformTokens();
    if (tokenData) {
      saveTokens(tokenData);
      console.log('\nAccessToken:', tokenData.accessToken);
    } else {
      console.log('获取Token失败');
      process.exit(1);
    }
  })();
}
