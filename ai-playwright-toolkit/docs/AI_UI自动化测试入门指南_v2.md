# AI 辅助 UI 自动化测试入门指南

本指南面向刚开始使用 AI 辅助编写 Playwright UI 自动化测试的测试工程师，提供从项目搭建到提示词优化的完整指导。

---

## 目录

1. [快速开始](#1-快速开始)
2. [项目初始化](#2-项目初始化)
3. [技术栈选择](#3-技术栈选择)
4. [获取元素信息](#4-获取元素信息)
   - [4.6 方法 4：让 AI 生成页面分析报告](#46-方法-4让-ai-生成页面分析报告)
5. [编写提示词](#5-编写提示词)
6. [常见场景提示词示例](#6-常见场景提示词示例)
7. [常见问题与解决方案](#7-常见问题与解决方案)
8. [测试数据管理](#8-测试数据管理)
9. [最佳实践](#9-最佳实践)
10. [实际案例对比](#10-实际案例对比)
11. [总结](#11-总结)
12. [修改历史](#12-修改历史)

---

## 1. 快速开始

### 1.1 第一步：选择技术栈

根据团队背景选择：
- **TypeScript**：适合前端团队，功能最完整，官方首推
- **Python**：适合 Python 团队，学习曲线平缓

详细对比见[技术栈选择](#3-技术栈选择)章节。

### 1.2 第二步：获取元素信息

**最重要的一步**：在请求 AI 帮助前，先获取实际的元素信息。

**方法**：
1. 使用浏览器开发者工具（F12）
2. 使用 Playwright Inspector（PWDEBUG=1）
3. 获取前端源代码（最佳）

### 1.3 第三步：编写提示词

使用提供的模板，包含实际元素信息，避免 AI 做假设。

### 1.4 适用 AI 工具说明

本指南中的提示词模板适用于主流 AI 编程工具，使用方式略有差异：

| 工具 | 提供文件的方式 | 备注 |
|------|--------------|------|
| **Claude Code** | `@文件路径` 引用文件，或直接将文件拖入对话 | 支持读取前端项目文件 |
| **Cursor** | `@文件路径` 引用文件，或在对话中粘贴代码片段 | 支持读取前端项目文件 |
| **Copilot** | 在 IDE 中打开相关文件后提问 | 依赖当前打开的文件上下文 |

**建议**：无论使用哪种工具，都要将前端组件文件（如 `.vue`、`.tsx`）直接提供给 AI，而不是仅描述页面功能。

---

## 2. 项目初始化

### 2.1 TypeScript 项目初始化

#### 2.1.1 环境准备

**安装 Node.js**（如果还没有）：
- Node.js 18 或更高版本（推荐 LTS 版本）
- 从 https://nodejs.org 下载安装

**验证安装**：
```bash
node --version  # 应显示 v18.x.x 或更高
npm --version
```

#### 2.1.2 快速初始化（推荐）

使用官方脚手架一键创建：
```bash
# 创建项目目录
mkdir paas-log-e2e
cd paas-log-e2e

# 使用官方脚手架初始化
npm init playwright@latest .
```

初始化过程中的选项选择：
- Language：**TypeScript**
- Test directory：`tests`
- GitHub Actions：`No`
- Install browsers：`Yes`

#### 2.1.3 项目结构

**标准项目结构**：
```
paas-log-e2e/
├── pages/                  # Page Object 模式页面类
│   └── login.page.ts
├── tests/                  # 测试用例目录
│   └── login.spec.ts
├── fixtures/               # 自定义 fixture（可选）
│   └── auth.fixture.ts
├── test-results/           # 测试结果（自动生成）
│   ├── report/
│   ├── auth/               # 登录态存储
│   └── screenshots/
├── playwright.config.ts    # Playwright 配置文件
├── package.json
└── tsconfig.json
```

#### 2.1.3.1 前端项目与测试项目的组织方式

**重要决策**：在创建测试项目前，需要决定前端项目和测试项目的组织方式。

##### 🎯 推荐方案：完全分开（独立项目）

**项目结构**：
```
workspace/
├── paas-log/                    # 前端项目（独立）
│   ├── src/
│   ├── package.json
│   └── vite.config.js
│
└── paas-log-e2e/                # 测试项目（独立）
    ├── tests/
    ├── pages/
    ├── playwright.config.ts
    └── package.json
```

**优点**：
- ✅ **职责清晰**：前端和测试完全分离，各自独立维护
- ✅ **依赖隔离**：前端项目的依赖不会影响测试项目
- ✅ **便于 AI 辅助开发**：只需提供前端项目路径，AI 可以分析前端代码
- ✅ **符合最佳实践**：生产环境推荐

**在提示词中使用**：
```
前端项目路径：D:\projects\paas-log
测试项目路径：D:\projects\paas-log-e2e（新建的测试项目）
```

##### 其他方案对比

| 方案 | 推荐度 | 适用场景 |
|------|--------|---------|
| **完全分开** | ⭐⭐⭐⭐⭐ | **生产环境推荐** |
| **测试在前端里** | ⭐⭐⭐ | 小型项目，同一人维护 |
| **前端在测试里** | ❌ | **不推荐** |

---

#### 2.1.4 基础配置文件

**playwright.config.ts**：
```typescript
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: false,
  retries: 1,
  reporter: [
    ['html', { outputFolder: 'test-results/report', open: 'never' }],
  ],
  use: {
    baseURL: 'http://mtp-test.belle.cn',
    channel: 'chrome',
    headless: false,  // 调试时设为 false，CI 时设为 true
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    locale: 'zh-CN',
  },
});
```

**package.json scripts**：
```json
{
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "report": "playwright show-report test-results/report"
  }
}
```

#### 2.1.5 Page Object 模式说明

**概念**：将页面元素和操作封装成类，提高代码复用性和可维护性。AI 生成的代码默认遵循此模式。

**示例**：
```typescript
// pages/login.page.ts
import { Page } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) {}

  async navigate() {
    await this.page.goto('/');
  }

  async login(username: string, password: string) {
    await this.page.locator('#username').fill(username);
    await this.page.locator('#password').fill(password);
    await this.page.locator('#submit_name_password').click();
  }
}
```

**优势**：
- 代码复用：页面操作集中管理
- 易于维护：元素变化只需修改一处
- 可读性强：测试用例更清晰

#### 2.1.6 第一个测试用例

**使用 AI 创建第一个测试**：

```
我需要创建一个简单的登录测试用例。

项目信息：
- 测试框架：Playwright (TypeScript)
- 测试目标：http://mtp-test.belle.cn

登录页面的 HTML 元素信息：
- 用户名输入框：<input id="username" type="text" name="username">
- 密码输入框：<input id="password" type="password" name="password">
- 登录按钮：<input id="submit_name_password" type="submit" value="登录">

请帮我：
1. 创建 pages/login.page.ts（Page Object 类）
2. 创建 tests/login.spec.ts（测试用例）
3. 使用最精确的定位器（优先 ID）
4. 代码要简洁
```

---

### 2.2 Python 项目初始化

#### 2.2.1 环境准备

**安装 Python**（如果还没有）：
- Python 3.8 或更高版本
- 推荐使用虚拟环境

**创建虚拟环境**：
```bash
# Windows
python -m venv venv
venv\Scripts\activate

# Linux/Mac
python3 -m venv venv
source venv/bin/activate
```

#### 2.2.2 安装依赖

**创建 requirements.txt**：
```txt
pytest==7.4.3
playwright==1.40.0
pytest-playwright==0.4.3
pytest-html==4.1.1
```

**安装依赖**：
```bash
pip install -r requirements.txt
playwright install chromium
```

#### 2.2.3 项目结构

**标准项目结构**：
```
ui-playwright-python/
├── pages/              # Page Object 模式页面类
│   ├── __init__.py
│   └── login_page.py
├── tests/             # 测试用例目录
│   ├── __init__.py
│   └── test_login.py
├── utils/             # 工具类（可选）
│   └── __init__.py
├── test-results/      # 测试结果（自动生成）
│   ├── report.html
│   ├── auth/          # 登录态存储
│   └── screenshots/
├── conftest.py        # pytest 配置和 fixture
├── pytest.ini         # pytest 配置文件
└── requirements.txt   # 依赖包
```

#### 2.2.4 基础配置文件

**pytest.ini**：
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
base_url = http://mtp-test.belle.cn
addopts =
    --html=test-results/report.html
    --self-contained-html
    --capture=no
    -v
markers =
    login: 登录相关测试
```

**conftest.py**（基础版）：
```python
import pytest
from playwright.sync_api import Page
import os
from datetime import datetime

@pytest.fixture(scope="session")
def browser_type_launch_args():
    """配置浏览器启动参数"""
    return {
        "channel": "chrome",
        "headless": False,  # 调试时设为 False，CI 时设为 True
    }

# base_url 已在 pytest.ini 中通过 base_url = 配置，无需在此重复定义
# 如需动态切换环境，可使用以下方式覆盖：
# @pytest.fixture(scope="session")
# def base_url():
#     return os.getenv("TEST_BASE_URL", "http://mtp-test.belle.cn")

@pytest.hookimpl(tryfirst=True, hookwrapper=True)
def pytest_runtest_makereport(item, call):
    """记录测试结果，用于截图"""
    outcome = yield
    rep = outcome.get_result()
    setattr(item, "rep_" + rep.when, rep)

@pytest.fixture(autouse=True)
def setup_screenshot_on_failure(page: Page, request):
    """测试失败时自动截图"""
    yield
    if hasattr(request.node, "rep_call") and request.node.rep_call.failed:
        today = datetime.now().strftime("%Y-%m-%d")
        screenshot_dir = os.path.join("test-results", "screenshots", today)
        os.makedirs(screenshot_dir, exist_ok=True)
        test_name = request.node.name
        timestamp = datetime.now().strftime("%H%M%S")
        screenshot_path = os.path.join(
            screenshot_dir,
            f"{test_name}_{timestamp}.png"
        )
        page.screenshot(path=screenshot_path, full_page=True)
        print(f"\n[截图已保存] {screenshot_path}")
```

#### 2.2.5 Page Object 模式说明

**概念**：与 TypeScript 版本相同，将页面元素和操作封装成类。AI 生成的代码默认遵循此模式。

**示例**：
```python
# pages/login_page.py
from playwright.sync_api import Page

class LoginPage:
    def __init__(self, page: Page):
        self.page = page
        self.username_input = page.locator('#username')
        self.password_input = page.locator('#password')
        self.login_button = page.locator('#submit_name_password')

    def navigate(self):
        self.page.goto("/")

    def login(self, username: str, password: str):
        self.username_input.fill(username)
        self.password_input.fill(password)
        self.login_button.click()
```

#### 2.2.6 第一个测试用例

**使用 AI 创建第一个测试**：

```
我需要创建一个简单的登录测试用例。

项目信息：
- 测试框架：pytest + Playwright (Python)
- 测试目标：http://mtp-test.belle.cn

登录页面的 HTML 元素信息：
- 用户名输入框：<input id="username" type="text" name="username">
- 密码输入框：<input id="password" type="password" name="password">
- 登录按钮：<input id="submit_name_password" type="submit" value="登录">

请帮我：
1. 创建 pages/login_page.py（Page Object 类）
2. 创建 tests/test_login.py（测试用例）
3. 使用最精确的定位器（优先 ID）
4. 代码要简洁
```

---

## 3. 技术栈选择

### 3.1 快速决策

**选择 TypeScript，如果**：
- 团队熟悉 JavaScript/TypeScript
- 需要最新功能和最佳调试体验
- 前端团队主导测试

**选择 Python，如果**：
- 团队主要是 Python 背景
- 需要快速上手
- 已有 Python 测试框架

### 3.2 详细对比

| 维度 | TypeScript | Python | 推荐 |
|------|-----------|--------|------|
| 官方支持 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | TS |
| 类型安全 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐ | TS |
| 调试工具 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | TS |
| 学习曲线 | ⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Python |
| 代码简洁 | ⭐⭐⭐⭐ | ⭐⭐⭐⭐⭐ | Python |
| 维护性 | ⭐⭐⭐⭐⭐ | ⭐⭐⭐⭐ | TS |

**综合建议**：
- 新项目：优先 TypeScript（功能完整，工具完善）
- Python 团队：选择 Python（学习成本低，足够使用）

### 3.3 代码示例对比

**TypeScript**：
```typescript
import { test, expect } from '@playwright/test';

test('登录测试', async ({ page }) => {
  await page.goto('https://example.com/login');
  await page.getByPlaceholder('用户名').fill('admin');
  await page.getByPlaceholder('密码').fill('123456');
  await page.getByRole('button', { name: '登录' }).click();
  await expect(page).toHaveURL(/dashboard/);
});
```

**Python**：
```python
from playwright.sync_api import Page, expect

def test_login(page: Page):
    page.goto("https://example.com/login")
    page.get_by_placeholder("用户名").fill("admin")
    page.get_by_placeholder("密码").fill("123456")
    page.get_by_role("button", name="登录").click()
    expect(page).to_have_url(/dashboard/)
```

---

## 4. 获取元素信息

### 4.1 为什么重要？

**失败案例**：尝试了 20+ 种定位策略都失败，原因是没有提供实际元素信息。

**实际元素**：
```html
<input id="submit_name_password" type="submit" value="登录">
```

**错误假设**：AI 假设是 `button` 标签，创建了大量无用策略。

### 4.2 定位器优先级参考

获取元素信息时，重点关注以下属性，优先级从高到低：

| 优先级 | 属性 | 示例 | 说明 |
|--------|------|------|------|
| 1 | `data-testid` | `data-testid="login-btn"` | 测试专用，最稳定 |
| 2 | `id` | `id="submit_name_password"` | 唯一标识 |
| 3 | `name` | `name="username"` | 表单元素常见 |
| 4 | Role + 文本 | `role="button" + "登录"` | 语义化定位 |
| 5 | CSS 类 | `class="btn-primary"` | 易变，谨慎使用 |
| 6 | 纯文本 | `"登录"` | 最后备选 |

**在提示词中告诉 AI 优先使用哪种**：
```
请优先使用 data-testid，其次使用 id，不要创建过多备用策略。
```

### 4.3 方法 1：浏览器开发者工具（最常用）

**步骤**：
1. 打开目标网页
2. 按 `F12` 打开开发者工具
3. 点击元素选择器图标（左上角箭头图标）
4. 在页面上点击目标元素
5. 在 Elements 面板查看 HTML 代码
6. 复制关键属性：`id`、`name`、`type`、`class`、`data-testid`

**示例**：
```
右键元素 → Inspect → 查看 HTML
复制：id="submit_name_password" type="submit" value="登录"
```

### 4.4 方法 2：Playwright Inspector

**启动方式（TypeScript）**：
```bash
# 启动 Inspector（推荐方式）
PWDEBUG=1 npx playwright test

# 使用 --debug 模式，逐步执行
npx playwright test --debug

# 只运行指定测试文件
npx playwright test tests/login.spec.ts --debug
```

**启动方式（Python，供参考）**：
```bash
# Windows PowerShell
$env:PWDEBUG=1; pytest -s -v

# Linux/Mac
PWDEBUG=1 pytest -s -v
```

**功能**：
- 逐步执行测试，实时查看页面
- 点击页面元素后，Inspector 自动生成定位器建议
- 可以直接在 Inspector 中编辑定位器并高亮验证
- 查看操作日志和网络请求

**使用技巧**：
- 启动后点击 Inspector 工具栏中的"Pick locator"按钮
- 在页面上悬停目标元素，Inspector 会实时显示推荐的定位器
- 复制推荐的定位器，粘贴到提示词中提供给 AI

**在代码中插入断点（TypeScript）**：

需要在某个位置暂停查看页面状态时，直接在代码里加一行：
```typescript
test('登录测试', async ({ page }) => {
  await page.goto('/login');
  await page.pause();  // ← 执行到这里会暂停，打开 Inspector
  await page.locator('#username').fill('admin');
});
```

等价的 Python 写法：`page.pause()`

### 4.5 方法 3：前端源代码（最佳）

**如果可以获得前端源代码，价值最大**：

**如何提供前端源代码**：
1. 提供前端项目路径，方便 AI 分析项目结构
2. 提供具体的组件文件路径（如：`src/views/LoginView.vue`）
3. 如果无法提供完整路径，至少提供相关组件的代码片段

**示例**：
```
前端项目路径：D:\projects\frontend-project
相关组件：src/views/LoginView.vue
```

#### 4.5.1 优势

1. **精确的定位信息**
   - 直接看到 `data-testid`（测试专用属性，最稳定）
   - 了解所有元素属性
   - 知道哪些属性是稳定的

2. **理解业务逻辑**
   - 状态管理（表单状态、加载状态、错误状态）
   - 异步操作（API 调用、页面跳转）
   - 验证规则（表单验证、错误提示）
   - 路由信息（页面跳转路径）

3. **更好的测试设计**
   - 覆盖所有场景
   - 准确的断言
   - 合理的等待

#### 4.5.2 示例：Vue3 组件

```vue
<!-- src/views/LoginView.vue -->
<template>
  <form id="login-form" data-testid="login-form" @submit.prevent="handleSubmit">
    <input
      id="username"
      v-model="formData.username"
      name="username"
      type="text"
      placeholder="请输入用户名"
      data-testid="username-input"
    />
    <div v-if="errors.username" class="error-message" data-testid="username-error">
      {{ errors.username }}
    </div>

    <input
      id="password"
      v-model="formData.password"
      name="password"
      type="password"
      placeholder="请输入密码"
      data-testid="password-input"
    />

    <button
      id="submit_name_password"
      type="submit"
      data-testid="login-submit-btn"
      :disabled="loading"
    >
      登录
    </button>

    <div v-if="loading" data-testid="loading-spinner">登录中...</div>
    <div v-if="errors.general" class="error-message" data-testid="general-error">
      {{ errors.general }}
    </div>
  </form>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { loginAPI } from '@/api/auth'

const router = useRouter()
const formData = ref({ username: '', password: '' })
const errors = ref({})
const loading = ref(false)

const handleSubmit = async () => {
  loading.value = true
  if (!formData.value.username) {
    errors.value = { username: '用户名不能为空' }
    loading.value = false
    return
  }
  try {
    await loginAPI(formData.value)
    router.push('/dashboard')
  } catch (error) {
    errors.value = { general: error.message || '登录失败' }
  } finally {
    loading.value = false
  }
}
</script>
```

**从源代码中提取的关键信息**：
- ✅ `data-testid` 属性（最优先使用）
- ✅ `id`、`name`、`type` 等属性
- ✅ 状态变化逻辑（loading、errors）
- ✅ 异步操作流程
- ✅ 路由跳转（`/dashboard`）

---

### 4.6 方法 4：让 AI 生成页面分析报告

**概念**：在正式生成测试代码之前，先让 AI 把源代码或 HTML 分析整理成一份结构化的**页面元素分析报告**，存档备用。后续写任何用例时直接带上这份报告，不需要再重新提供源代码。

#### 4.6.1 为什么需要这一步

| 对比项 | 直接用源代码 | 先生成分析报告 |
|--------|------------|--------------|
| 每次写用例 | 需要重新贴源代码（内容长） | 带上报告即可（更简洁） |
| AI 理解质量 | 每次重新解析，理解可能偏差 | 分析结论已固定，不会漂移 |
| 组件库场景 | 源码是 `<el-button>`，AI 容易误判 | 报告直接记录实际渲染后的 DOM 属性 |
| 团队共享 | 需要源码访问权限 | 报告可单独共享 |
| 可追溯性 | 无记录 | 报告可版本管理 |

**特别注意**：如果项目使用了 UI 组件库（Element Plus、Ant Design Vue 等），源代码里写的是 `<el-input>`，但实际渲染到页面的是一堆 `<div><input class="el-input__inner">...`，两者差距很大。这种情况下，分析报告应基于 **F12 看到的实际 DOM**，而不是源码。

#### 4.6.2 生成分析报告的提示词

**有源代码时**：

```
请分析以下前端组件，不要生成测试代码，只输出页面元素分析报告。

组件文件：src/views/LoginView.vue
（粘贴组件完整代码）

路由配置：
（粘贴路由相关代码）

请按以下格式输出分析报告：
1. 可用定位器清单（含 data-testid、id、name 等所有可用属性）
2. 动态/条件渲染元素（v-if / v-show 控制的元素，及其出现条件）
3. 业务逻辑（表单验证规则、API 调用时机、状态变化顺序）
4. 路由信息（当前页路径、操作后的跳转路径）
5. 建议的测试场景清单
```

**无源代码（使用 F12 实际 DOM）时**：

```
请分析以下页面的实际 DOM 结构，不要生成测试代码，只输出页面元素分析报告。

页面 URL：http://mtp-test.belle.cn/login
页面标题：账户登录

关键区域的 HTML（从 F12 复制）：
（粘贴 HTML）

请按以下格式输出分析报告：
1. 可用定位器清单
2. 元素状态说明（哪些元素有禁用/隐藏状态）
3. 建议的测试场景清单
```

#### 4.6.3 分析报告示例输出

以下是 AI 应该输出的报告格式（存为 `pages/login.analysis.md`）：

```markdown
# 页面分析报告 - 登录页

**页面路径**：/login
**最后分析时间**：2026-03-18

## 1. 可用定位器清单

| 元素 | 首选定位器 | 备用定位器 | 说明 |
|------|-----------|-----------|------|
| 用户名输入框 | `[data-testid="username-input"]` | `#username` | 始终可见 |
| 密码输入框 | `[data-testid="password-input"]` | `#password` | 始终可见 |
| 提交按钮 | `[data-testid="login-submit-btn"]` | `#submit_name_password` | loading 时 disabled |
| 加载动画 | `[data-testid="loading-spinner"]` | - | 条件渲染 |
| 用户名错误提示 | `[data-testid="username-error"]` | - | 条件渲染 |
| 通用错误提示 | `[data-testid="general-error"]` | - | 条件渲染 |

## 2. 动态/条件渲染元素

| 元素 | 出现条件 | 消失条件 |
|------|---------|---------|
| loading-spinner | 点击提交后立即出现 | API 返回后消失 |
| username-error | username 为空时点击提交 | 重新输入后消失 |
| general-error | API 返回失败 | 下次提交时消失 |
| login-submit-btn[disabled] | loading 期间 | loading 结束后恢复 |

## 3. 业务逻辑

- **前端校验**：username 为空时不发 API，直接显示 username-error
- **提交流程**：点击提交 → loading=true（按钮禁用）→ 调用 loginAPI → loading=false
- **成功**：跳转到 /dashboard
- **失败**：显示 general-error，页面留在 /login

## 4. 路由信息

- 当前页：`/login`
- 登录成功跳转：`/dashboard`

## 5. 建议测试场景

1. ✅ 正常登录 → 验证跳转到 /dashboard
2. ✅ 用户名为空提交 → 验证 username-error 出现，不发 API
3. ✅ 密码错误 → 验证 general-error 出现
4. ✅ 提交过程中 → 验证按钮 disabled，loading-spinner 出现
5. ✅ 登录失败后重试 → 验证 general-error 消失，可重新提交
```

#### 4.6.4 在后续提示词中使用报告

有了分析报告后，写新用例时不需要再提供源码，直接引用报告即可：

```
请基于以下页面分析报告，为登录页新增一个"密码错误"的测试用例。

【页面分析报告】
（粘贴 login.analysis.md 的内容，或 @login.analysis.md 引用文件）

要求：
- 使用报告中的首选定位器
- 注意提交过程中的 loading 状态等待逻辑
- 测试框架：Playwright (TypeScript)
```

---

## 5. 编写提示词

### 5.1 核心原则

1. **先获取信息，再创建定位器**
2. **优先使用最精确的定位方式**（data-testid > ID > 属性 > Role > 类 > 文本）
3. **提供完整上下文**（HTML 代码、页面信息、错误信息）
4. **明确要求**（"不要创建过多无用策略"）

### 5.2 提示词模板

#### 5.2.1 TypeScript 新项目

```
我需要为一个新的前端项目创建 Playwright 自动化测试框架。

项目信息：
- 项目名称：xxx 管理系统
- 测试目标：http://mtp-test.belle.cn
- 测试框架：Playwright (TypeScript)
- 前端框架：Vue3

前端项目路径：D:\projects\frontend-project

登录页面的 HTML 元素信息：
- 用户名输入框：<input id="username" type="text" name="username">
- 密码输入框：<input id="password" type="password" name="password">
- 登录按钮：<input id="submit_name_password" type="submit" value="登录">
- 登录成功后跳转 URL：/dashboard

请帮我：
1. 初始化 playwright.config.ts（baseURL、Chrome、headless: false）
2. 创建 pages/login.page.ts（Page Object 类，优先使用 ID 定位）
3. 创建 tests/login.spec.ts（测试用例）
4. 代码要简洁，不要创建过多无用的定位策略
```

#### 5.2.2 Python 新项目（含前端源代码）

```
我需要为一个新的前端项目创建 Playwright 自动化测试框架。

项目信息：
- 项目名称：xxx 管理系统
- 测试目标：http://mtp-test.belle.cn
- 测试框架：pytest + Playwright (Python)
- 前端框架：Vue3

前端项目路径：D:\projects\frontend-project

登录页面的前端源代码：
（粘贴 src/views/LoginView.vue 的完整内容）

路由配置（src/router/index.js）：
{
  path: '/login',
  component: () => import('@/views/LoginView.vue')
},
{
  path: '/dashboard',
  component: () => import('@/views/DashboardView.vue')
}

请帮我：
1. 分析前端项目结构，了解组件组织方式
2. 创建标准的测试项目结构（Page Object 模式）
3. 创建基础配置文件（pytest.ini, conftest.py, requirements.txt）
4. 创建 LoginPage 类，优先使用 data-testid 定位器
5. 创建完整的登录测试用例，包括：
   - 正常登录流程（考虑 loading 状态和页面跳转）
   - 用户名为空验证
   - 密码错误验证
6. 代码要简洁，不要创建过多无用的定位策略
```

#### 5.2.3 Python 新项目（无前端源代码）

```
我需要为一个新的前端项目创建 Playwright 自动化测试框架。

项目信息：
- 项目名称：用户管理系统
- 测试目标：http://mtp-test.belle.cn
- 测试框架：pytest + Playwright (Python)
- 前端框架：Vue3

登录页面的实际 HTML 元素信息（通过开发者工具获取）：
- 用户名输入框：<input type="text" id="username" name="username">
- 密码输入框：<input type="password" id="password" name="password">
- 登录按钮：<input id="submit_name_password" name="submit" type="submit" value="登录">
- 错误提示：<div class="error-message">密码不正确</div>

要求：
1. 使用 Page Object 模式
2. 定位器优先使用 ID，提供 2-3 个备用方案
3. 测试失败时自动截图
4. 生成 HTML 测试报告
5. 代码要简洁，不要创建过多无用的定位策略
```

#### 5.2.4 新增测试用例

```
我需要为现有的 Playwright 测试项目添加新的测试用例。

项目信息：
- 测试项目路径：D:\cursorProjects\ui-playwright-python
- 前端项目路径：D:\projects\frontend-project
- 现有页面类：pages/login_page.py
- 测试文件：tests/test_login.py

新测试用例需求：
- 测试场景：验证"忘记密码"功能
- 测试步骤：
  1. 在登录页面点击"忘记密码"链接
  2. 输入注册邮箱
  3. 点击"发送重置邮件"按钮
  4. 验证成功提示信息

实际 HTML 元素信息：
- 忘记密码链接：<a href="/forgot-password" id="forgot-password-link">忘记密码？</a>
- 邮箱输入框：<input type="email" id="reset-email" name="email">
- 发送按钮：<button type="button" id="send-reset-btn">发送重置邮件</button>
- 成功提示：<div id="reset-success-msg">重置邮件已发送，请查收</div>

请帮我：
1. 在 LoginPage 类中添加忘记密码相关的方法
2. 创建新的测试用例 test_forgot_password
3. 使用最精确的定位器（优先 ID）
4. 遵循现有的代码风格和规范
5. 不要创建过多无用的定位策略
```

#### 5.2.5 定位器失败调试

```
我的 Playwright 定位器失败了，需要帮助调试。

失败信息：
- 测试用例：test_login_success
- 目标元素：登录按钮
- 失败的定位器：page.locator('button:has-text("登录")')
- 错误信息：TimeoutError: Locator.click: Timeout 2000ms exceeded

实际页面元素信息（通过开发者工具获取）：
<input class="btn btn-primary"
       id="submit_name_password"
       name="submit"
       type="submit"
       value="登录">

页面上下文：
- URL：http://mtp-test.belle.cn/login
- 元素位置：在表单 <form id="login-form"> 内
- 是否动态加载：否

请帮我：
1. 分析为什么当前定位器失败（是 input 不是 button）
2. 根据实际 HTML 提供正确的定位器（优先使用 ID）
3. 提供 2-3 个备用定位器
4. 更新代码，使用精简的定位策略
```

#### 5.2.6 定位器失败（无 HTML 信息时）

```
我的 Playwright 定位器失败了，但我还没有获取到实际的 HTML 元素信息。

失败信息：
- 目标元素：登录按钮
- 失败的定位器：page.locator('button:has-text("登录")')
- 错误信息：TimeoutError: Locator.click: Timeout 2000ms exceeded
- URL：http://mtp-test.belle.cn/login

请先帮我：
1. 告诉我如何获取这个元素的 HTML 代码
   - 使用浏览器开发者工具的步骤
   - 使用 Playwright Inspector 的步骤
   - 需要关注哪些关键属性

2. 获取到 HTML 信息后，我会再次请求帮助创建正确的定位器

不要基于假设创建大量定位策略，我需要先看到实际的元素信息。
```

#### 5.2.7 截图 + HTML 组合（无源码时辅助定位）

当无法获取前端源代码、开发者工具也难以定位元素时，可以结合截图和局部 HTML 一起提供给 AI：

```
我的定位器一直失败，我提供截图和局部 HTML 帮助你分析。

失败信息：
- 目标元素：搜索框右侧的筛选按钮
- 错误：Timeout 5000ms exceeded

页面截图：
（将截图拖入对话 / 使用 @截图路径 引用）

截图中目标区域的 HTML（通过开发者工具复制的外层容器 HTML）：
<div class="search-bar">
  <input id="keyword" type="text" placeholder="请输入关键词">
  <span class="filter-icon" data-action="open-filter">
    <i class="icon-filter"></i>
    筛选
  </span>
</div>

请根据截图和 HTML 帮我：
1. 确认目标元素是哪个（截图中描述位置）
2. 提供最精确的定位器
3. 不要猜测，只基于提供的 HTML 创建定位器
```

**使用截图的注意事项**：
- Claude Code：直接将截图文件拖入对话，或使用 `@文件路径` 引用
- Cursor：将截图拖入对话框
- 截图要清晰，目标元素区域尽量放大
- 截图配合 HTML 使用效果最佳，单独使用截图 AI 容易猜测

---

## 6. 常见场景提示词示例

### 6.1 场景 1：表单填写

```
我需要创建一个表单填写测试用例。

表单 HTML 信息：
- 姓名输入框：<input type="text" id="name" name="name" placeholder="姓名">
- 邮箱输入框：<input type="email" id="email" name="email">
- 国家下拉框：<select id="country" name="country">
    <option value="cn">中国</option>
    <option value="us">美国</option>
  </select>
- 消息文本框：<textarea id="message" name="message"></textarea>
- 提交按钮：<button type="submit" id="submit-btn">提交</button>

测试数据：
- 姓名：张三
- 邮箱：zhangsan@example.com
- 国家：中国（value="cn"）
- 消息：这是一条测试消息

请帮我创建测试用例，使用最精确的定位器（优先 ID）。
```

### 6.2 场景 2：文件上传

```
我需要创建一个文件上传测试用例。

文件上传元素：
<input type="file" id="file-upload" accept=".pdf,.doc">

测试文件：
- 文件路径：test-data/sample.pdf
- 文件类型：PDF

验证元素（上传成功后显示）：
<div class="upload-success">上传成功</div>

请帮我创建测试用例，包括文件上传和成功验证。
```

### 6.3 场景 3：下拉选择

```
我需要创建一个下拉选择测试用例。

下拉框 HTML：
<select id="country" name="country">
  <option value="cn">中国</option>
  <option value="us">美国</option>
  <option value="jp">日本</option>
</select>

测试需求：
- 选择"中国"（value="cn"）
- 使用最稳定的选择方式（优先通过 value）

请帮我创建测试用例。
```

### 6.4 场景 4：表格操作

```
我需要创建一个表格操作测试用例。

表格 HTML 结构：
<table id="user-table">
  <tbody>
    <tr data-user-id="123">
      <td>张三</td>
      <td>zhangsan@example.com</td>
      <td>
        <button data-action="edit" data-user-id="123">编辑</button>
        <button data-action="delete" data-user-id="123">删除</button>
      </td>
    </tr>
  </tbody>
</table>

测试需求：
1. 定位用户 ID 为"123"的行的编辑按钮并点击
2. 验证该行的第一列显示"张三"

请使用 data-user-id 和 data-action 属性进行定位，这是最稳定的方式。
```

### 6.5 场景 5：模态框/弹窗

```
我需要创建一个模态框操作测试用例。

触发按钮：
<button class="delete-btn" id="delete-user-123">删除</button>

模态框 HTML：
<div class="modal" id="confirm-modal">
  <div class="modal-content">
    <p>确定要删除吗？</p>
    <button id="confirm-btn">确定</button>
    <button id="cancel-btn">取消</button>
  </div>
</div>

测试步骤：
1. 点击删除按钮触发模态框
2. 等待模态框出现（需要等待，因为模态框是动态显示的）
3. 点击"确定"按钮
4. 等待模态框消失

请帮我创建测试用例，注意添加合理的等待机制。
```

### 6.6 场景 6：iframe 处理

```
我需要创建一个 iframe 操作测试用例。

页面包含 iframe：
<iframe id="login-iframe" src="/login-frame"></iframe>

iframe 内的登录表单：
- 用户名输入框：<input type="text" id="username" name="username">
- 密码输入框：<input type="password" id="password" name="password">
- 登录按钮：<button type="submit" id="submit">登录</button>

重要提示：这些元素都在 iframe 内，需要先切换到 iframe 才能操作。

请帮我创建测试用例，确保正确处理 iframe 切换。
```

### 6.7 场景 7：动态加载元素

```
我需要创建一个动态加载元素的测试用例。

页面行为：
- 页面加载时显示 loading：<div class="loading">加载中...</div>
- 数据加载完成后显示列表：
  <div class="user-list">
    <div class="user-item">用户1</div>
  </div>

测试需求：
1. 等待 loading 消失
2. 等待用户列表出现
3. 验证用户列表不为空

重要提示：使用智能等待（wait_for），不要使用固定延迟（time.sleep）。

请帮我创建测试用例。
```

### 6.8 场景 8：错误提示验证

```
我需要创建一个错误提示验证测试用例。

登录表单元素：
- 用户名：<input type="text" id="username">
- 密码：<input type="password" id="password">
- 登录按钮：<button type="submit" id="login-btn">登录</button>

错误提示元素（输入错误密码后显示）：
<div class="error-message" id="error-msg">密码不正确</div>

测试数据：
- 用户名：admin
- 密码：wrongpassword（错误密码）

验证要求：
1. 错误提示元素应该可见
2. 错误提示文本应该是"密码不正确"

请帮我创建测试用例。
```

### 6.9 场景 9：SSO / 扫码登录处理

```
我需要创建一个支持 SSO 扫码登录的测试框架。

项目信息：
- 测试框架：Playwright (TypeScript) / pytest + Playwright (Python)
- 测试目标：https://paas.belle.net.cn/
- 认证方式：SSO 扫码登录（跳转到第三方认证页面）

登录流程说明：
1. 访问系统后自动跳转到 SSO 登录页（URL 包含 /sso 或 /login）
2. 需要手动扫码完成认证
3. 登录成功后跳转回 https://paas.belle.net.cn/dashboard

要求：
1. 首次运行时打开浏览器，等待手动扫码（最多等待 3 分钟）
2. 登录成功后将登录态保存到文件（test-results/auth/storage_state.json）
3. 后续测试自动加载登录态，无需重复扫码
4. 如果已保存的登录态已过期，自动重新触发扫码流程

请帮我：
1. 创建登录态保存和复用的 fixture
2. 创建一个使用已登录状态的示例测试用例
3. 说明登录态过期时如何重置（删除 storage_state.json 文件）
```

### 6.10 场景 10：登录态复用（storageState）

```
我需要优化现有测试框架，避免每个测试用例都重新登录。

项目信息：
- 测试框架：Playwright (TypeScript) / pytest + Playwright (Python)
- 当前问题：每个测试用例都执行登录操作，运行效率低

当前登录元素：
- 用户名：<input id="username" type="text">
- 密码：<input id="password" type="password">
- 登录按钮：<input id="submit_name_password" type="submit" value="登录">
- 登录成功后 URL：http://mtp-test.belle.cn/dashboard

要求：
1. 首次运行时正常登录并保存登录态到 test-results/auth/storage_state.json
2. 后续运行直接加载已保存的登录态，跳过登录步骤
3. 提供一个 authPage fixture 供所有需要登录的测试使用

请修改配置文件，实现登录态复用。
```

---

## 7. 常见问题与解决方案

### 7.1 问题 1：定位器失败，尝试了多种策略都不行

**原因**：
- 缺少实际元素信息
- AI 基于假设创建了大量策略
- 没有优先使用最精确的定位方式

**解决方案**：
1. 使用开发者工具获取实际 HTML
2. 在提示词中提供完整的元素信息
3. 要求优先使用 ID 或 data-testid

**自动诊断**：当定位失败超过 3 次时，可让 AI 帮你生成诊断脚本，在测试失败时自动收集页面信息：

```
我的定位器一直失败，请帮我生成一个诊断脚本，在测试失败时：
1. 截取当前页面截图保存到 test-results/diagnostics/
2. 输出页面中所有带 id 属性的元素列表
3. 输出页面中所有带 data-testid 属性的元素列表
```

### 7.2 问题 2：AI 创建了太多无用的定位策略

**原因**：
- 提示词中没有明确要求
- 没有提供实际元素信息

**解决方案**：
- 在提示词中明确要求："不要创建过多无用的定位策略"
- 提供实际元素信息，让 AI 创建精确的定位器

### 7.3 问题 3：不知道如何获取元素信息

**解决方案**：
1. **浏览器开发者工具**（推荐）：F12 → 元素选择器 → 选择元素 → 查看 HTML
2. **Playwright Inspector**：运行 `PWDEBUG=1` 启动，在 Inspector 中选择元素
3. **前端源代码**（最佳）：提供前端项目路径，让 AI 直接分析组件文件

### 7.4 问题 4：测试不稳定，经常失败

**原因**：
- 使用了易变的定位器（如动态 class）
- 没有等待异步操作完成

**解决方案**：
1. 优先使用稳定的定位器（ID、data-testid）
2. 根据源代码理解异步逻辑，添加合理的等待
3. 在提示词中说明元素是否动态加载

### 7.5 问题 5：需要 SSO / 扫码登录，每次运行都要重新扫码

**原因**：没有保存和复用登录态。

**解决方案**：使用 `storageState` 保存登录状态，详见 [8.5 SSO 场景下的登录态管理](#85-sso-场景下的登录态管理)。

**快速重置**：当登录态过期时，删除 `test-results/auth/storage_state.json` 文件，下次运行会重新触发登录。

---

## 8. 测试数据管理

### 8.1 测试数据准备

**TypeScript**：
```typescript
test('登录测试', async ({ page }) => {
  const username = '180394826';
  const password = 'xxxxxx';
  const loginPage = new LoginPage(page);
  await loginPage.login(username, password);
});
```

**Python**：
```python
def test_login(page: Page):
    username = "180394826"
    password = "xxxxxx"
    login_page = LoginPage(page)
    login_page.login(username, password)
```

**使用环境变量（推荐生产环境）**：

TypeScript：
```typescript
const username = process.env.TEST_USERNAME ?? '180394826';
const password = process.env.TEST_PASSWORD ?? 'xxxxxx';
```

Python：
```python
import os
username = os.getenv("TEST_USERNAME", "180394826")
password = os.getenv("TEST_PASSWORD", "xxxxxx")
```

### 8.2 数据驱动测试

**TypeScript**：
```typescript
import { test } from '@playwright/test';

const loginCases = [
  { username: '180394826', password: 'xxxxxxx', expected: true },
  { username: '180394826', password: 'wrongpassword', expected: false },
  { username: '', password: 'xxxxxxx', expected: false },
];

for (const { username, password, expected } of loginCases) {
  test(`登录测试 - ${username}`, async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.navigate();
    await loginPage.login(username, password);
    // 根据 expected 断言
  });
}
```

**Python**：
```python
import pytest

@pytest.mark.parametrize("username,password,expected", [
    ("180394826", "xxxxxxx", True),
    ("180394826", "wrongpassword", False),
    ("", "xxxxxxx", False),
])
def test_login_scenarios(page: Page, username, password, expected):
    login_page = LoginPage(page)
    login_page.navigate()
    login_page.login(username, password)
    if expected:
        assert login_page.is_login_successful()
    else:
        assert not login_page.is_login_successful()
```

### 8.3 环境配置

**TypeScript（playwright.config.ts）**：
```typescript
const ENV = process.env.TEST_ENV ?? 'test';
const environments = {
  test: { baseURL: 'http://mtp-test.belle.cn' },
  staging: { baseURL: 'http://mtp-staging.belle.cn' },
};

export default defineConfig({
  use: { baseURL: environments[ENV].baseURL },
});
```

**Python（config/environments.py）**：
```python
import os

ENVIRONMENTS = {
    "test": {"base_url": "http://mtp-test.belle.cn"},
    "staging": {"base_url": "http://mtp-staging.belle.cn"},
}

env = os.getenv("TEST_ENV", "test")
config = ENVIRONMENTS[env]
```

### 8.4 登录态复用（storageState）

适用于**普通账号密码登录**的场景，避免每个测试用例都重新登录。

**TypeScript - fixtures/auth.fixture.ts**：
```typescript
import { test as base, Page, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const STORAGE_STATE_PATH = 'test-results/auth/storage_state.json';

export const test = base.extend<{ authPage: Page }, { authContext: BrowserContext }>({
  authContext: [async ({ browser, baseURL }, use) => {
    fs.mkdirSync(path.dirname(STORAGE_STATE_PATH), { recursive: true });

    let context;
    if (fs.existsSync(STORAGE_STATE_PATH)) {
      context = await browser.newContext({ storageState: STORAGE_STATE_PATH });
    } else {
      context = await browser.newContext();
      const page = await context.newPage();
      await page.goto(`${baseURL}/login`);
      await page.locator('#username').fill('admin');
      await page.locator('#password').fill('password');
      await page.locator('#submit_name_password').click();
      await page.waitForURL('**/dashboard');
      await context.storageState({ path: STORAGE_STATE_PATH });
      await page.close();
    }

    await use(context);
    await context.close();
  }, { scope: 'worker' }],

  authPage: async ({ authContext }, use) => {
    const page = await authContext.newPage();
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';
```

**在测试中使用（TypeScript）**：
```typescript
import { test, expect } from '../fixtures/auth.fixture';

test('dashboard 页面', async ({ authPage }) => {
  await authPage.goto('/dashboard');
  // 无需登录，直接测试
});
```

**Python - conftest.py**：
```python
import os
import pytest
from playwright.sync_api import Browser, Page

STORAGE_STATE_PATH = "test-results/auth/storage_state.json"

@pytest.fixture(scope="session")
def authenticated_context(browser: Browser, base_url: str):
    """Session 级别的已登录上下文，整个测试会话只登录一次"""
    os.makedirs(os.path.dirname(STORAGE_STATE_PATH), exist_ok=True)

    if os.path.exists(STORAGE_STATE_PATH):
        context = browser.new_context(storage_state=STORAGE_STATE_PATH)
    else:
        context = browser.new_context()
        page = context.new_page()
        page.goto(f"{base_url}/login")
        page.locator('#username').fill('admin')
        page.locator('#password').fill('password')
        page.locator('#submit_name_password').click()
        page.wait_for_url('**/dashboard')
        context.storage_state(path=STORAGE_STATE_PATH)
        page.close()

    yield context
    context.close()

@pytest.fixture
def auth_page(authenticated_context) -> Page:
    """已登录的页面 fixture，在测试中直接使用"""
    page = authenticated_context.new_page()
    yield page
    page.close()
```

**登录态失效时**：删除 `test-results/auth/storage_state.json`，下次运行自动重新登录并保存。

### 8.5 SSO 场景下的登录态管理

适用于**第三方 SSO 扫码登录**的场景，首次手动扫码一次，后续自动复用。

**TypeScript - fixtures/sso.fixture.ts**：
```typescript
import { test as base, Page, BrowserContext } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';

const STORAGE_STATE_PATH = 'test-results/auth/storage_state.json';

export const test = base.extend<{ ssoPage: Page }, { ssoContext: BrowserContext }>({
  ssoContext: [async ({ browser, baseURL }, use) => {
    fs.mkdirSync(path.dirname(STORAGE_STATE_PATH), { recursive: true });

    let context;
    if (fs.existsSync(STORAGE_STATE_PATH)) {
      context = await browser.newContext({ storageState: STORAGE_STATE_PATH });
      const page = await context.newPage();
      await page.goto(baseURL!);
      // 验证登录态是否仍有效
      if (!page.url().includes('/login') && !page.url().includes('/sso')) {
        await page.close();
        await use(context);
        await context.close();
        return;
      }
      await page.close();
      await context.close();
    }

    // 登录态无效，重新登录
    context = await browser.newContext();
    const page = await context.newPage();
    await page.goto(baseURL!);
    console.log('\n[等待登录] 请在浏览器中完成扫码登录，最多等待 3 分钟...');
    await page.waitForURL('**/dashboard', { timeout: 180000 });
    console.log('[登录成功] 登录态已保存，后续测试自动复用');
    await context.storageState({ path: STORAGE_STATE_PATH });
    await page.close();

    await use(context);
    await context.close();
  }, { scope: 'worker' }],

  ssoPage: async ({ ssoContext }, use) => {
    const page = await ssoContext.newPage();
    await use(page);
    await page.close();
  },
});

export { expect } from '@playwright/test';
```

**Python - conftest.py**：
```python
import os
import pytest
from playwright.sync_api import Browser, Page

STORAGE_STATE_PATH = "test-results/auth/storage_state.json"

@pytest.fixture(scope="session")
def sso_context(browser: Browser, base_url: str):
    """SSO 扫码登录 - 首次手动扫码，之后自动复用登录态"""
    os.makedirs(os.path.dirname(STORAGE_STATE_PATH), exist_ok=True)

    if os.path.exists(STORAGE_STATE_PATH):
        context = browser.new_context(storage_state=STORAGE_STATE_PATH)
        page = context.new_page()
        page.goto(base_url)
        if '/login' not in page.url and '/sso' not in page.url:
            page.close()
            yield context
            context.close()
            return
        page.close()
        context.close()

    context = browser.new_context()
    page = context.new_page()
    page.goto(base_url)
    print("\n[等待登录] 请在浏览器中完成扫码登录，最多等待 3 分钟...")
    page.wait_for_url('**/dashboard', timeout=180000)
    print("[登录成功] 登录态已保存，后续测试自动复用")
    context.storage_state(path=STORAGE_STATE_PATH)
    page.close()

    yield context
    context.close()

@pytest.fixture
def sso_page(sso_context) -> Page:
    """已通过 SSO 登录的页面 fixture"""
    page = sso_context.new_page()
    yield page
    page.close()
```

**重置登录态**：删除 `test-results/auth/storage_state.json`，下次运行重新扫码。

---

## 9. 最佳实践

### 9.1 信息收集检查清单

在请求 AI 帮助前，确保：

- [ ] 已获取实际的 HTML 元素代码
- [ ] 已确认元素的 id、name、type、data-testid 等关键属性
- [ ] 已确认元素是否在 iframe 中
- [ ] 已确认元素是否是动态加载的
- [ ] 已尝试使用浏览器开发者工具查看元素
- [ ] 如果可能，已获取前端源代码或组件文件

### 9.2 提示词结构

**好的提示词应该包含**：

```
1. 项目/场景背景（技术栈、测试目标）
2. 实际 HTML 元素信息（最重要！）
3. 当前问题/需求
4. 具体要求
5. 约束条件（如"不要创建过多策略"）
```

### 9.3 避免的常见错误

❌ **不要只说**："帮我定位登录按钮"
✅ **应该说**："帮我定位登录按钮，HTML 是 `<input id="submit" type="submit" value="登录">`"

❌ **不要假设**："应该是个 button 标签"
✅ **应该提供**：实际的 HTML 代码

❌ **不要要求**："创建所有可能的定位策略"
✅ **应该要求**："提供最精确的定位器，2-3 个备用方案"

### 9.4 实际案例中的好做法

**案例**：日志中心 UI 自动化测试项目

```
新建一个日志中心UI自动化测试项目，使用nodejs+Playwright,
参照我的前端项目代码实现(paas-log目录下)，先整理好日志中心UI自动化测试项列表，
然后开发对应的自动化测试脚本，paas平台访问地址为：https://paas.belle.net.cn/，
访问paas平台后会跳转到内部SSO登录页，等待我扫码登录完成后即可以开始自动化测试
```

**✅ 做得好的地方**：

1. **明确技术栈**：`nodejs+Playwright`，AI 清楚项目类型
2. **提供前端项目路径**：`paas-log目录下`，AI 可直接分析源代码
3. **明确测试目标**：日志中心，测试范围清晰
4. **提供访问地址**：明确测试环境
5. **说明特殊流程**：SSO 扫码登录，AI 知道需要等待手动操作
6. **明确任务步骤**：先整理列表再开发脚本，分工清晰

**💡 可以进一步优化的地方**：

- 补充前端框架信息（如 Vue3）
- 提供完整的前端项目路径（如 `D:\projects\paas-log`）
- 说明 SSO 登录成功的判断条件（URL 变化、特定元素出现）
- 明确定位器优先级要求

---

## 10. 实际案例对比

### 10.1 ❌ 不好的提示词

```
帮我定位登录按钮，应该是个 button 标签，可能在表单里。
```

**问题**：
- 只有假设，没有实际信息
- AI 会创建大量可能的定位策略
- 效率低，容易失败

### 10.2 ✅ 好的提示词

```
帮我定位登录按钮，实际 HTML 如下：

<input class="btn btn-primary btn-from"
       id="submit_name_password"
       name="submit"
       type="submit"
       value="登录">

请提供最精确的定位器，并给出 2-3 个备用方案。
```

**优势**：
- 有实际元素信息
- AI 可以创建精确的定位器
- 效率高，成功率高

---

## 11. 总结

### 11.1 核心原则

1. **先获取信息，再创建定位器**
   - 使用开发者工具或 Playwright Inspector
   - 如果可能，获取前端源代码

2. **优先使用最精确的定位方式**
   - data-testid > ID > 属性 > Role > 类 > 文本
   - 不要创建过多备用策略

3. **提供完整上下文**
   - 包含实际的 HTML 代码
   - 说明元素的位置和加载方式
   - 提供错误信息（如果失败）

4. **明确要求**
   - 在提示词中明确："不要创建过多无用策略"
   - 要求："优先使用 ID"、"提供 2-3 个备用方案"

### 11.2 关键要点

- ✅ **获取实际元素信息**是最重要的步骤
- ✅ **使用开发者工具**是获取信息的最佳方式
- ✅ **前端源代码**提供最大的价值
- ✅ **登录态复用**（storageState）避免重复登录，提升效率
- ❌ **不要基于假设**创建定位器
- ❌ **不要创建过多**无用的定位策略

### 11.3 快速参考

| 场景 | 关键信息 | 参考章节 |
|------|---------|---------|
| TypeScript 新项目 | HTML 元素信息 | Section 5, 模板 1 |
| Python 新项目（有源码） | 前端项目路径 + 组件代码 | Section 5, 模板 2 |
| Python 新项目（无源码） | HTML 元素信息 | Section 5, 模板 3 |
| 新增测试用例 | 相关元素信息 | Section 5, 模板 4 |
| 定位器失败（有 HTML） | 实际 HTML + 错误信息 | Section 5, 模板 5 |
| 定位器失败（无 HTML） | 先获取信息 | Section 5, 模板 6 |
| 定位器失败（有截图） | 截图 + 局部 HTML | Section 5, 模板 7 |
| SSO 扫码登录 | 登录流程说明 | Section 6, 场景 9 |
| 登录态复用 | 当前登录元素信息 | Section 6, 场景 10 |

---

## 12. 修改历史

### 2026-03-18

**结构调整**：
- ✅ 章节从 16 个精简为 12 个，聚焦"项目初始化"和"提示词使用"核心主题
- ✅ 删除与 AI 辅助无关的传统手工操作内容（等待机制、断言方法、慢速执行、查看日志、断点调试、性能优化、团队协作）
- ✅ 重新分配保留内容：
  - Page Object 说明 → 并入 Section 2，Python/TypeScript 各有一节
  - 定位器优先级 → 并入 Section 4 为 4.2
  - Playwright Inspector → 并入 Section 4 为 4.4，补充完整操作说明
  - 浏览器可见模式 → 并入配置文件注释说明
  - 自动诊断机制 → 并入 Section 7.1
- ✅ TypeScript 示例统一调整为优先展示（Section 1、2、3、5、8 均 TS 在前）

**新增内容**：
- ✅ Section 1.4：适用 AI 工具说明（Claude Code / Cursor / Copilot）
- ✅ Section 2.1：TypeScript 项目初始化（完整章节，调整为优先展示）
- ✅ Section 4.6：让 AI 生成页面分析报告（新工作流步骤，支持分析结果复用）
- ✅ Section 5.2.1：TypeScript 新项目提示词模板（调整为首位）
- ✅ Section 5.2.7：截图 + HTML 组合提示词模板
- ✅ Section 6.9：SSO / 扫码登录处理场景
- ✅ Section 6.10：登录态复用（storageState）场景
- ✅ Section 7.5：SSO 登录相关问题解决方案
- ✅ Section 8.4：登录态复用实现（TypeScript 优先 + Python）
- ✅ Section 8.5：SSO 场景下的登录态管理（TypeScript 优先 + Python）

### 2026-03-13

**新增内容**：
- ✅ 添加实际案例中的好做法章节
- ✅ 添加前端项目与测试项目的组织方式章节

**优化内容**：
- ✅ 将常见场景示例改为 AI 提示词模板形式
- ✅ 将所有 React 示例改为 Vue3 示例

**修复内容**：
- ✅ 修复章节序号问题，统一格式

---

**最后更新**：2026-03-18
