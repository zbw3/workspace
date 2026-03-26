#!/bin/bash
# Playwright E2E 项目初始化脚本（Mac / Linux）
#
# 用法：
#   ./init-e2e.sh http://your-app.com
#   ./init-e2e.sh http://your-app.com my-app-e2e
#

set -e

URL=$1
PROJECT_NAME=${2:-"e2e-tests"}
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
TOOLKIT_DIR="$(dirname "$SCRIPT_DIR")"
TEMPLATES_DIR="$TOOLKIT_DIR/templates"
SKILLS_DIR="$TOOLKIT_DIR/skills"

if [ -z "$URL" ]; then
  echo "用法：./init-e2e.sh <测试目标URL> [项目名称]"
  echo "示例：./init-e2e.sh http://your-app.com my-app-e2e"
  exit 1
fi

echo ""
echo "=== Playwright E2E 项目初始化 ==="
echo "目标 URL：$URL"
echo "项目名称：$PROJECT_NAME"
echo ""

# 1. 创建目录结构
echo "[1/5] 创建目录结构..."
mkdir -p pages tests fixtures test-results
echo "      pages/ tests/ fixtures/ test-results/ 创建完成"

# 2. 生成 playwright.config.ts
echo "[2/5] 生成 playwright.config.ts..."
cat > playwright.config.ts << EOF
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  fullyParallel: false,
  retries: 1,
  use: {
    baseURL: '$URL',
    channel: 'chrome',
    headless: false,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
  },
  reporter: [['html', { outputFolder: 'test-results/report' }]],
});
EOF
echo "      playwright.config.ts 生成完成"

# 3. 生成 package.json
echo "[3/5] 生成 package.json..."
cat > package.json << EOF
{
  "name": "$PROJECT_NAME",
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
EOF
echo "      package.json 生成完成"

# 4. 复制模板文件
echo "[4/6] 复制模板文件..."

cat > fixtures/auth.fixture.ts << 'EOF'
import { test as base, Browser, BrowserContext, Page } from '@playwright/test';
import * as path from 'path';

const STORAGE_STATE = path.resolve('fixtures/storage-state.json');

type AuthFixtures = {
  authPage: Page;
};

export const test = base.extend<AuthFixtures, { authContext: BrowserContext }>({
  authContext: [async ({ browser }: { browser: Browser }, use: (context: BrowserContext) => Promise<void>) => {
    // TODO: 填入实际登录逻辑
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
EOF

cat > .gitignore << 'EOF'
node_modules/
test-results/
playwright-report/
fixtures/storage-state.json
EOF

if [ -f "$TEMPLATES_DIR/discovery.spec.ts" ]; then
  cp "$TEMPLATES_DIR/discovery.spec.ts" tests/discovery.spec.ts
fi
echo "      auth.fixture.ts / .gitignore / discovery.spec.ts 复制完成"

# 5. 部署 Skill 文件
echo "[5/6] 部署 Skill 文件..."
mkdir -p .claude/commands
cp "$SKILLS_DIR"/*.md .claude/commands/
echo "      analyze-page / gen-tests / fix-locator 部署完成"

# 6. 安装依赖
echo "[6/6] 安装依赖..."

if [ -d "node_modules" ]; then
  echo "      node_modules 已存在，跳过 npm install"
else
  echo "      运行 npm install..."
  npm install
fi

echo "      运行 npx playwright install chromium..."
npx playwright install chromium

echo ""
echo "======================================"
echo "  初始化完成，正在启动 Claude Code..."
echo "======================================"
echo ""
echo "进入 Claude Code 后输入："
echo "  /project:analyze-page   开始分析目标页面"
echo ""

# 自动启动 Claude Code
claude
