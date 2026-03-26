# Playwright E2E 项目初始化脚本（Windows PowerShell）
#
# 用法：
#   .\init-e2e.ps1 -Url http://your-app.com
#   .\init-e2e.ps1 -Url http://your-app.com -ProjectName my-app-e2e
#
param(
    [Parameter(Mandatory=$true, HelpMessage="测试目标 URL，如 http://your-app.com")]
    [string]$Url,

    [string]$ProjectName = "e2e-tests"
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
$ToolkitDir = Split-Path -Parent $ScriptDir
$TemplatesDir = Join-Path $ToolkitDir "templates"
$SkillsDir = Join-Path $ToolkitDir "skills"

Write-Host ""
Write-Host "=== Playwright E2E 项目初始化 ===" -ForegroundColor Cyan
Write-Host "目标 URL：$Url"
Write-Host "项目名称：$ProjectName"
Write-Host ""

# 1. 创建目录结构
Write-Host "[1/6] 创建目录结构..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path "pages", "tests", "fixtures", "test-results" | Out-Null
Write-Host "      pages/ tests/ fixtures/ test-results/ 创建完成" -ForegroundColor Green

# 2. 生成 playwright.config.ts
Write-Host "[2/6] 生成 playwright.config.ts..." -ForegroundColor Yellow
@"
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 1,
  use: {
    baseURL: '$Url',
    channel: 'chrome',
    headless: false,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  reporter: [['html', { outputFolder: 'test-results/report' }]],
});
"@ | Set-Content "playwright.config.ts" -Encoding UTF8
Write-Host "      playwright.config.ts 生成完成" -ForegroundColor Green

# 3. 生成 package.json
Write-Host "[3/6] 生成 package.json..." -ForegroundColor Yellow
@"
{
  "name": "$ProjectName",
  "version": "1.0.0",
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "report": "playwright show-report test-results/report"
  },
  "devDependencies": {
    "@playwright/test": "^1.40.0",
    "@types/node": "^20.0.0"
  }
}
"@ | Set-Content "package.json" -Encoding UTF8
Write-Host "      package.json 生成完成" -ForegroundColor Green

# 4. 复制模板文件
Write-Host "[4/6] 复制模板文件..." -ForegroundColor Yellow

@"
import { test as base, Browser, BrowserContext, Page } from '@playwright/test';
import * as path from 'path';

const STORAGE_STATE = path.resolve('fixtures/storage-state.json');

type AuthFixtures = {
  authPage: Page;
};

export const test = base.extend<AuthFixtures, { authContext: BrowserContext }>({
  authContext: [async ({ browser }: { browser: Browser }, use: (context: BrowserContext) => Promise<void>) => {
    // TODO: 填入实际登录逻辑
    // 示例：
    // const context = await browser.newContext();
    // const page = await context.newPage();
    // await page.goto('/login');
    // await page.fill('[data-testid="username"]', 'your-username');
    // await page.fill('[data-testid="password"]', 'your-password');
    // await page.click('[data-testid="submit"]');
    // await page.waitForURL('**/dashboard');
    // await context.storageState({ path: STORAGE_STATE });
    // await page.close();
    // await use(context);
    // await context.close();

    const context = await browser.newContext();
    await use(context);
    await context.close();
  }, { scope: 'worker' }],

  authPage: async ({ authContext }: { authContext: BrowserContext }, use: (page: Page) => Promise<void>) => {
    const page = await authContext.newPage();
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';
"@ | Set-Content "fixtures/auth.fixture.ts" -Encoding UTF8

@"
node_modules/
test-results/
playwright-report/
fixtures/storage-state.json
"@ | Set-Content ".gitignore" -Encoding UTF8

$discoveryTemplate = Join-Path $TemplatesDir "discovery.spec.ts"
if (Test-Path $discoveryTemplate) {
    Copy-Item $discoveryTemplate "tests/discovery.spec.ts"
}
Write-Host "      auth.fixture.ts / .gitignore / discovery.spec.ts 复制完成" -ForegroundColor Green

# 5. 部署 Skill 文件到 .claude/commands/
Write-Host "[5/6] 部署 Skill 文件..." -ForegroundColor Yellow
New-Item -ItemType Directory -Force -Path ".claude\commands" | Out-Null
Copy-Item "$SkillsDir\*.md" ".claude\commands\" -Force
Write-Host "      analyze-page / gen-tests / fix-locator 部署完成" -ForegroundColor Green

# 6. 安装依赖
Write-Host "[6/6] 安装依赖..." -ForegroundColor Yellow

if (Test-Path "node_modules") {
    Write-Host "      node_modules 已存在，跳过 npm install" -ForegroundColor Gray
} else {
    Write-Host "      运行 npm install..." -ForegroundColor Gray
    npm install
}

Write-Host "      运行 npx playwright install chromium..." -ForegroundColor Gray
npx playwright install chromium

Write-Host ""
Write-Host "======================================" -ForegroundColor Cyan
Write-Host "  初始化完成，正在启动 Claude Code..." -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "进入 Claude Code 后输入：" -ForegroundColor White
Write-Host "  /project:analyze-page   开始分析目标页面" -ForegroundColor Yellow
Write-Host ""

# 自动启动 Claude Code
claude
