# AI 辅助 UI 自动化测试入门指南

本指南面向刚开始使用 AI 辅助编写 Playwright UI 自动化测试的测试工程师，提供从项目搭建到提示词优化的完整指导。

---

## 目录

1. [快速开始](#1-快速开始)
2. [项目初始化](#2-项目初始化)
3. [基础概念](#3-基础概念)
4. [技术栈选择](#4-技术栈选择)
5. [获取元素信息](#5-获取元素信息)
6. [编写提示词](#6-编写提示词)
7. [常见场景的AI提示词示例](#7-常见场景的ai提示词示例)
8. [调试技巧](#8-调试技巧)
9. [常见问题与解决方案](#9-常见问题与解决方案)
10. [测试数据管理](#10-测试数据管理)
11. [性能优化](#11-性能优化)
12. [最佳实践](#12-最佳实践)
13. [实际案例对比](#13-实际案例对比)
14. [总结](#14-总结)
15. [团队协作](#15-团队协作)
16. [修改历史](#16-修改历史)

---

## 1. 快速开始

### 1.1 第一步：选择技术栈

根据团队背景选择：
- **Python**：适合 Python 团队，学习曲线平缓
- **TypeScript**：适合前端团队，功能最完整

详细对比见[技术栈选择](#4-技术栈选择)章节。

### 1.2 第二步：获取元素信息

**最重要的一步**：在请求 AI 帮助前，先获取实际的元素信息。

**方法**：
1. 使用浏览器开发者工具（F12）
2. 使用 Playwright Inspector（PWDEBUG=1）
3. 获取前端源代码（最佳）

### 1.3 第三步：编写提示词

使用提供的模板，包含实际元素信息，避免 AI 做假设。

---

## 2. 项目初始化

### 2.1 Python 项目初始化

#### 2.1.1 环境准备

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

#### 2.1.2 安装依赖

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

#### 2.1.3 项目结构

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
│   ├── __init__.py
│   └── page_diagnostic.py
├── test-results/      # 测试结果（自动生成）
│   ├── report.html
│   └── screenshots/
├── conftest.py        # pytest 配置和 fixture
├── pytest.ini         # pytest 配置文件
└── requirements.txt   # 依赖包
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
- ✅ **版本控制独立**：可以分别管理版本和发布
- ✅ **CI/CD 独立**：可以分别配置构建和测试流程
- ✅ **团队协作友好**：前端团队和测试团队可以独立工作
- ✅ **便于 AI 辅助开发**：只需提供前端项目路径，AI 可以分析前端代码
- ✅ **符合最佳实践**：生产环境推荐

**在提示词中使用**：
```
前端项目路径：
D:\projects\paas-log

测试项目路径：
D:\projects\paas-log-e2e（新建的测试项目）
```

##### 其他方案对比

| 方案 | 推荐度 | 适用场景 |
|------|--------|---------|
| **完全分开** | ⭐⭐⭐⭐⭐ | **生产环境推荐** |
| **测试在前端里** | ⭐⭐⭐ | 小型项目，同一人维护 |
| **前端在测试里** | ❌ | **不推荐** |

**关键点**：
- 测试项目**不需要**包含前端代码
- 通过提供前端项目路径，AI 可以分析前端代码
- 两个项目独立维护，通过路径关联

---

#### 2.1.4 基础配置文件

**pytest.ini**：
```ini
[pytest]
testpaths = tests
python_files = test_*.py
python_classes = Test*
python_functions = test_*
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
        "headless": False,  # 调试时设为 False
    }

@pytest.fixture(scope="session")
def base_url():
    """测试基础 URL"""
    return "http://mtp-test.belle.cn"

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

#### 2.1.5 第一个测试用例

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

## 3. 基础概念

### 3.1 Page Object 模式

**概念**：将页面元素和操作封装成类，提高代码复用性和可维护性。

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

**优势**：
- 代码复用：页面操作集中管理
- 易于维护：元素变化只需修改一处
- 可读性强：测试用例更清晰

### 3.2 定位器基础

**定位器优先级**（从高到低）：
1. `data-testid` - 测试专用，最稳定
2. `id` - 唯一标识
3. `name` 属性
4. `Role + Name` - 语义化
5. CSS 类选择器
6. 文本定位器

**示例**：
```python
# 最佳：data-testid
page.get_by_test_id("login-submit-btn")

# 次选：ID
page.locator('#submit_name_password')

# 属性定位
page.locator('input[name="submit"]')

# Role 定位
page.get_by_role("button", name="登录")
```

### 3.3 等待机制

**显式等待**（推荐）：
```python
# 等待元素可见
page.locator('#submit').wait_for(state="visible")

# 等待元素可点击
page.locator('#submit').wait_for(state="attached")

# 等待页面加载完成
page.wait_for_load_state("networkidle")
```

**隐式等待**：
```python
# 设置默认超时
page.set_default_timeout(10000)  # 10秒
```

**等待异步操作**：
```python
# 等待 loading 消失
page.get_by_test_id("loading").wait_for(state="hidden")

# 等待成功消息出现
page.get_by_test_id("success").wait_for(state="visible")
```

### 3.4 断言方法

**常用断言**：
```python
from playwright.sync_api import expect

# URL 断言
expect(page).to_have_url(/dashboard/)

# 文本断言
expect(page.locator('.message')).to_have_text('登录成功')

# 可见性断言
expect(page.locator('#submit')).to_be_visible()

# 属性断言
expect(page.locator('#username')).to_have_attribute('type', 'text')
```

---

## 4. 技术栈选择

### 4.1 快速决策

**选择 TypeScript，如果**：
- 团队熟悉 JavaScript/TypeScript
- 需要最新功能和最佳调试体验
- 前端团队主导测试

**选择 Python，如果**：
- 团队主要是 Python 背景
- 需要快速上手
- 已有 Python 测试框架

### 4.2 详细对比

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

### 4.3 代码示例对比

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

## 5. 获取元素信息

### 5.1 为什么重要？

**失败案例**：尝试了 20+ 种定位策略都失败，原因是没有提供实际元素信息。

**实际元素**：
```html
<input id="submit_name_password" type="submit" value="登录">
```

**错误假设**：AI 假设是 `button` 标签，创建了大量无用策略。

### 5.2 方法 1：浏览器开发者工具（最常用）

**步骤**：
1. 打开目标网页
2. 按 `F12` 打开开发者工具
3. 点击元素选择器图标（左上角）
4. 在页面上选择目标元素
5. 在 Elements 面板查看 HTML 代码
6. 复制关键属性：`id`、`name`、`type`、`class`、`data-testid`

**示例**：
```
右键元素 → Inspect → 查看 HTML
复制：id="submit_name_password" type="submit" value="登录"
```

### 5.3 方法 2：Playwright Inspector

**步骤**：
1. 运行 `PWDEBUG=1 pytest -s`
2. 在 Inspector 窗口中选择元素
3. 查看生成的定位器建议
4. 复制元素的 HTML 信息

### 5.4 方法 3：前端源代码（最佳）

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

#### 5.4.1 优势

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

#### 5.4.2 示例：Vue3 组件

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
      class="form-control"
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
      class="form-control"
      data-testid="password-input"
    />
    
    <button
      id="submit_name_password"
      type="submit"
      class="btn btn-primary"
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

const formData = ref({
  username: '',
  password: '',
  remember: false
})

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

**前端项目结构**：
```
frontend-project/
├── src/
│   ├── views/
│   │   └── LoginView.vue          # 登录页面组件
│   ├── components/                # 公共组件
│   ├── router/
│   │   └── index.js               # 路由配置
│   └── api/
│       └── auth.js                 # API 接口
├── package.json
└── vite.config.js
```

**从源代码中提取的关键信息**：
- ✅ `data-testid` 属性（最优先使用）
- ✅ `id`、`name`、`type` 等属性
- ✅ 状态变化逻辑（loading、errors）
- ✅ 异步操作流程
- ✅ 路由跳转（`/dashboard`）

---

## 6. 编写提示词

### 6.1 核心原则

1. **先获取信息，再创建定位器**
2. **优先使用最精确的定位方式**（ID > data-testid > 属性 > Role > 类 > 文本）
3. **提供完整上下文**（HTML 代码、页面信息、错误信息）
4. **明确要求**（"不要创建过多无用策略"）

### 6.2 提示词模板

#### 6.2.1 模板 1：新项目 - 完整提示词（含前端源代码）

```
我需要为一个新的前端项目创建 Playwright 自动化测试框架。

项目信息：
- 项目名称：xxx管理系统
- 测试目标：http://mtp-test.belle.cn
- 浏览器：Chrome
- 测试框架：pytest + Playwright (Python)
- 前端框架：Vue3

前端项目路径：
D:\projects\frontend-project

前端项目结构：
frontend-project/
├── src/
│   ├── views/
│   │   └── LoginView.vue          # 登录页面组件
│   ├── components/                # 公共组件
│   ├── router/
│   │   └── index.js               # 路由配置
│   └── api/
│       └── auth.js                 # API 接口
├── package.json
└── vite.config.js

登录页面的前端源代码：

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
      class="form-control"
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
      class="form-control"
      data-testid="password-input"
    />
    
    <input
      type="checkbox"
      id="remember-me"
      v-model="formData.remember"
      name="remember"
      data-testid="remember-checkbox"
    />
    <label for="remember-me">记住我</label>
    
    <button
      id="submit_name_password"
      type="submit"
      class="btn btn-primary"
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

const formData = ref({
  username: '',
  password: '',
  remember: false
})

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

路由配置（src/router/index.js）：
```javascript
{
  path: '/login',
  name: 'Login',
  component: () => import('@/views/LoginView.vue')
},
{
  path: '/dashboard',
  name: 'Dashboard',
  component: () => import('@/views/DashboardView.vue')
}
```

请帮我：
1. 分析前端项目结构，了解组件组织方式
2. 创建标准的测试项目结构（Page Object 模式）
3. 创建基础配置文件（pytest.ini, conftest.py, requirements.txt）
4. 创建 LoginPage 类，优先使用 data-testid 定位器
5. 创建完整的登录测试用例，包括：
   - 正常登录流程（考虑 loading 状态和页面跳转）
   - 用户名为空验证
   - 密码错误验证
   - 记住我功能
6. 理解 Vue3 的业务逻辑（响应式数据、路由跳转）后编写准确的断言和等待
7. 代码要简洁，不要创建过多无用的定位策略


#### 6.2.2 模板 2：新项目 - 基础版（无前端源代码）

```
我需要为一个新的前端项目创建 Playwright 自动化测试框架。

项目信息：
- 项目名称：用户管理系统
- 测试目标：http://mtp-test.belle.cn
- 浏览器：Chrome
- 测试框架：pytest + Playwright (Python)
- 前端框架：Vue3

前端项目路径：
D:\projects\frontend-project

前端项目结构（如果可提供）：
frontend-project/
├── src/
│   ├── views/                    # 页面组件
│   ├── components/              # 公共组件
│   ├── router/                  # 路由配置
│   └── api/                     # API 接口
├── package.json
└── vite.config.js

登录页面的实际 HTML 元素信息（通过开发者工具获取）：

- 用户名输入框：
  <input type="text" id="username" name="username" placeholder="请输入用户名" class="form-control">

- 密码输入框：
  <input type="password" id="password" name="password" placeholder="请输入密码" class="form-control">

- 登录按钮：
  <input class="btn btn-primary btn-from" 
         id="submit_name_password" 
         name="submit" 
         type="submit" 
         value="登录">

- 错误提示（如果存在）：
  <div class="error-message">密码不正确</div>

要求：
1. 使用 Page Object 模式
2. 定位器优先使用 ID，提供 2-3 个备用方案
3. 测试失败时自动截图
4. 生成 HTML 测试报告
5. 代码要简洁，不要创建过多无用的定位策略
```

#### 6.2.3 模板 3：新增测试用例

```
我需要为现有的 Playwright 测试项目添加新的测试用例。

项目信息：
- 测试项目路径：D:\cursorProjects\ui-playwright-python
- 前端项目路径：D:\projects\frontend-project（如果可提供）
- 现有页面类：pages/login_page.py
- 测试文件：tests/test_login.py
- 前端框架：Vue3

新测试用例需求：
- 测试场景：验证"忘记密码"功能
- 测试步骤：
  1. 在登录页面点击"忘记密码"链接
  2. 输入注册邮箱
  3. 点击"发送重置邮件"按钮
  4. 验证成功提示信息

实际 HTML 元素信息：
- 忘记密码链接：
  <a href="/forgot-password" id="forgot-password-link" class="link">忘记密码？</a>

- 邮箱输入框：
  <input type="email" id="reset-email" name="email" placeholder="请输入注册邮箱" class="form-control">

- 发送按钮：
  <button type="button" id="send-reset-btn" class="btn btn-primary">发送重置邮件</button>

- 成功提示：
  <div class="success-message" id="reset-success-msg">重置邮件已发送，请查收</div>

请帮我：
1. 在 LoginPage 类中添加忘记密码相关的方法
2. 创建新的测试用例 test_forgot_password
3. 使用最精确的定位器（优先 ID）
4. 遵循现有的代码风格和规范
5. 不要创建过多无用的定位策略
```

#### 6.2.4 模板 4：定位器失败调试

```
我的 Playwright 定位器失败了，需要帮助调试。

项目信息：
- 测试项目路径：D:\cursorProjects\ui-playwright-python
- 前端项目路径：D:\projects\frontend-project（如果可提供）
- 前端框架：Vue3

失败信息：
- 测试用例：test_login_success
- 目标元素：登录按钮
- 失败的定位器：page.locator('button:has-text("登录")')
- 错误信息：TimeoutError: Locator.click: Timeout 2000ms exceeded

实际页面元素信息（通过开发者工具获取）：
<input class="btn btn-primary btn-from" 
       id="submit_name_password" 
       name="submit" 
       type="submit" 
       value="登录"
       tabindex="5">

页面上下文：
- URL：http://mtp-test.belle.cn/login
- 页面标题：账户登录
- 元素位置：在表单 <form id="login-form"> 内
- 是否动态加载：否（页面加载时即存在）

当前代码：
```python
def click_login(self):
    login_button = self.page.locator('button:has-text("登录")')
    login_button.click()
```

请帮我：
1. 分析为什么当前定位器失败（是 button 标签但实际是 input）
2. 根据实际 HTML 提供正确的定位器
3. 提供最精确的定位方式（优先使用 ID: #submit_name_password）
4. 提供 2-3 个备用定位器
5. 更新代码，使用精简的定位策略
6. 不要创建过多无用的定位尝试
```

#### 6.2.5 模板 5：定位器失败 - 无 HTML 信息时

```
我的 Playwright 定位器失败了，但我还没有获取到实际的 HTML 元素信息。

项目信息：
- 测试项目路径：D:\cursorProjects\ui-playwright-python
- 前端项目路径：D:\projects\frontend-project（如果可提供）
- 前端框架：Vue3

失败信息：
- 测试用例：test_login_success
- 目标元素：登录按钮
- 失败的定位器：page.locator('button:has-text("登录")')
- 错误信息：TimeoutError: Locator.click: Timeout 2000ms exceeded

页面信息：
- URL：http://mtp-test.belle.cn/login
- 页面标题：账户登录

请先帮我：
1. 告诉我如何获取这个元素的 HTML 代码
   - 使用浏览器开发者工具的步骤
   - 使用 Playwright Inspector 的步骤
   - 如果可提供前端项目路径，分析对应的 Vue 组件文件
   - 需要关注哪些关键属性（id、data-testid、name、class 等）

2. 获取到 HTML 信息后，我会再次请求帮助创建正确的定位器

不要基于假设创建大量定位策略，我需要先看到实际的元素信息。

---

## 7. 常见场景的AI提示词示例

本章节提供常见测试场景的提示词模板，帮助您向AI准确描述需求。

### 7.1 场景 1：表单填写

**向AI描述时，需要提供的关键信息**：
- 表单中所有输入字段的HTML信息
- 每个字段的类型（text、email、select、textarea等）
- 需要填写的测试数据

**提示词模板**：
```
我需要创建一个表单填写测试用例。

表单HTML信息：
- 姓名输入框：<input type="text" id="name" name="name" placeholder="姓名">
- 邮箱输入框：<input type="email" id="email" name="email" placeholder="邮箱">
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

请帮我创建测试用例，使用最精确的定位器（优先ID）。
```

### 7.2 场景 2：文件上传

**向AI描述时，需要提供的关键信息**：
- 文件上传元素的HTML信息
- 文件路径和类型要求
- 上传成功后的验证元素

**提示词模板**：
```
我需要创建一个文件上传测试用例。

文件上传元素：
<input type="file" id="file-upload" accept=".pdf,.doc">

测试文件：
- 文件路径：test-data/sample.pdf
- 文件类型：PDF（符合accept要求）

验证元素（上传成功后显示）：
<div class="upload-success">上传成功</div>

请帮我创建测试用例，包括文件上传和成功验证。
```

### 7.3 场景 3：下拉选择

**向AI描述时，需要提供的关键信息**：
- 下拉框的HTML信息（包括所有选项）
- 选择方式（value、label或index）
- 需要选择的选项值

**提示词模板**：
```
我需要创建一个下拉选择测试用例。

下拉框HTML：
<select id="country" name="country">
  <option value="cn">中国</option>
  <option value="us">美国</option>
  <option value="jp">日本</option>
</select>

测试需求：
- 选择"中国"（value="cn"）
- 使用最稳定的选择方式（优先通过value）

请帮我创建测试用例。
```

### 7.4 场景 4：表格操作

**向AI描述时，需要提供的关键信息**：
- 表格结构（表头、数据行）
- 行的唯一标识（data属性、ID等）
- 需要操作的行和按钮信息
- 验证的数据内容

**提示词模板**：
```
我需要创建一个表格操作测试用例。

表格HTML结构：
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
1. 定位用户ID为"123"的行的编辑按钮并点击
2. 验证该行的第一列显示"张三"

请使用data-user-id和data-action属性进行定位，这是最稳定的方式。
```

### 7.5 场景 5：模态框/弹窗

**向AI描述时，需要提供的关键信息**：
- 触发模态框的按钮元素
- 模态框的HTML结构
- 模态框内的操作按钮
- 模态框的显示/隐藏状态

**提示词模板**：
```
我需要创建一个模态框操作测试用例。

触发按钮：
<button class="delete-btn" id="delete-user-123">删除</button>

模态框HTML：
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

### 7.6 场景 6：iframe 处理

**向AI描述时，需要提供的关键信息**：
- iframe元素的HTML信息
- iframe内的元素信息（需要操作的元素）
- 明确说明元素在iframe内

**提示词模板**：
```
我需要创建一个iframe操作测试用例。

页面包含iframe：
<iframe id="login-iframe" src="/login-frame"></iframe>

iframe内的登录表单（在iframe中）：
- 用户名输入框：<input type="text" id="username" name="username">
- 密码输入框：<input type="password" id="password" name="password">
- 登录按钮：<button type="submit" id="submit">登录</button>

测试数据：
- 用户名：admin
- 密码：123456

重要提示：这些元素都在iframe内，需要先切换到iframe才能操作。

请帮我创建测试用例，确保正确处理iframe切换。
```

### 7.7 场景 7：动态加载元素

**向AI描述时，需要提供的关键信息**：
- 加载指示器的元素（loading spinner等）
- 动态加载的目标元素
- 元素的加载时机和方式

**提示词模板**：
```
我需要创建一个动态加载元素的测试用例。

页面行为：
- 页面加载时会显示loading指示器：<div class="loading">加载中...</div>
- 数据加载完成后，显示用户列表：<div class="user-list">
  <div class="user-item">用户1</div>
  <div class="user-item">用户2</div>
</div>

测试需求：
1. 等待loading消失
2. 等待用户列表出现
3. 验证用户列表不为空

重要提示：这些元素是动态加载的，需要添加合理的等待机制，不要使用固定延迟（如time.sleep）。

请帮我创建测试用例，使用智能等待（wait_for）。
```

### 7.8 场景 8：错误提示验证

**向AI描述时，需要提供的关键信息**：
- 触发错误提示的操作
- 错误提示元素的HTML信息
- 期望的错误提示文本

**提示词模板**：
```
我需要创建一个错误提示验证测试用例。

测试场景：
- 在登录页面输入错误的密码
- 验证错误提示是否正确显示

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

请帮我创建测试用例，包括错误操作和提示验证。
```

---

## 8. 调试技巧

### 8.1 Playwright Inspector（推荐）

**启动方式**：
```bash
# Windows PowerShell
$env:PWDEBUG=1; pytest -s -v

# Linux/Mac
PWDEBUG=1 pytest -s -v
```

**功能**：
- 逐步执行测试
- 实时查看页面
- 编辑定位器并实时高亮
- 查看操作日志和网络请求

### 8.2 浏览器可见模式

**配置**：
```python
# conftest.py
@pytest.fixture(scope="session")
def browser_type_launch_args():
    return {
        "channel": "chrome",
        "headless": False,  # 显示浏览器
    }
```

**或使用命令行**：
```bash
pytest --headed -v -s
```

### 8.3 慢速执行模式

**配置**：
```python
# conftest.py
@pytest.fixture(scope="session")
def browser_type_launch_args():
    return {
        "channel": "chrome",
        "slow_mo": 1000,  # 每个操作延迟 1000ms
    }
```

### 8.4 查看测试日志

**运行测试时**：
```bash
pytest -v -s  # -v 详细输出，-s 显示 print
```

**在代码中添加日志**：
```python
def test_login(page: Page):
    print(f"当前 URL: {page.url}")
    print(f"页面标题: {page.title()}")
    
    # 执行操作
    page.locator('#username').fill('admin')
    print("已填写用户名")
```

### 8.5 使用自动诊断机制

当定位失败超过 3 次时，系统会自动：
- 收集页面信息
- 分析页面结构
- 生成诊断报告
- 提供定位器建议

**诊断报告位置**：
```
test-results/diagnostics/
├── test_name_diagnostic_timestamp.txt  # 诊断报告
└── test_name_screenshot_timestamp.png  # 页面截图
```

### 8.6 断点调试

**在代码中添加断点**：
```python
def test_login(page: Page):
    page.goto("/login")
    page.pause()  # 在这里暂停，打开 Inspector
    page.locator('#username').fill('admin')
```

**使用 VS Code 调试**：
1. 在代码中设置断点（点击行号左侧）
2. 按 `F5` 启动调试
3. 使用调试工具栏控制执行

---

## 9. 常见问题与解决方案

### 9.1 问题 1：定位器失败，尝试了多种策略都不行

**原因**：
- 缺少实际元素信息
- AI 基于假设创建了大量策略
- 没有优先使用最精确的定位方式

**解决方案**：
1. 使用开发者工具获取实际 HTML
2. 在提示词中提供完整的元素信息
3. 要求优先使用 ID 或 data-testid

### 9.2 问题 2：AI 创建了太多无用的定位策略

**原因**：
- 提示词中没有明确要求
- 没有提供实际元素信息

**解决方案**：
- 在提示词中明确要求："不要创建过多无用的定位策略"
- 提供实际元素信息，让 AI 创建精确的定位器

### 9.3 问题 3：不知道如何获取元素信息

**解决方案**：
1. **浏览器开发者工具**（推荐）：
   - F12 → 元素选择器 → 选择元素 → 查看 HTML

2. **Playwright Inspector**：
   - 运行 `PWDEBUG=1 pytest -s`
   - 在 Inspector 中选择元素

3. **前端源代码**（最佳）：
   - 如果可能，获取组件的 Vue 文件（.vue）代码
   - 直接看到所有属性和业务逻辑
   - 提供前端项目路径，方便 AI 分析项目结构

### 9.4 问题 4：测试不稳定，经常失败

**原因**：
- 使用了易变的定位器（如动态 class）
- 没有等待异步操作完成

**解决方案**：
1. 优先使用稳定的定位器（ID、data-testid）
2. 根据源代码理解异步逻辑，添加合理的等待
3. 使用 `wait_for()` 等待元素状态

---

## 10. 测试数据管理

### 10.1 测试数据准备

**方式 1：直接在测试中定义**
```python
def test_login(page: Page):
    username = "180394826"
    password = "xxxxxx"
    login_page = LoginPage(page)
    login_page.login(username, password)
```

**方式 2：使用配置文件**
```python
# config/test_data.py
TEST_USERS = {
    "valid": {
        "username": "180394826",
        "password": "xxxxxxx"
    },
    "invalid": {
        "username": "180394826",
        "password": "wrongpassword"
    }
}

# 在测试中使用
from config.test_data import TEST_USERS

def test_login(page: Page):
    user = TEST_USERS["valid"]
    login_page = LoginPage(page)
    login_page.login(user["username"], user["password"])
```

**方式 3：使用环境变量**
```python
import os

def test_login(page: Page):
    username = os.getenv("TEST_USERNAME", "180394826")
    password = os.getenv("TEST_PASSWORD", "xxxxxxx")
    login_page = LoginPage(page)
    login_page.login(username, password)
```

### 10.2 数据驱动测试

**使用 pytest 参数化**：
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

### 10.3 环境配置

**创建环境配置文件**：
```python
# config/environments.py
ENVIRONMENTS = {
    "test": {
        "base_url": "http://mtp-test.belle.cn",
        "username": "test_user",
        "password": "test_pass"
    },
    "staging": {
        "base_url": "http://mtp-staging.belle.cn",
        "username": "staging_user",
        "password": "staging_pass"
    }
}

# 使用
import os
from config.environments import ENVIRONMENTS

env = os.getenv("TEST_ENV", "test")
config = ENVIRONMENTS[env]
```

---

## 11. 性能优化

### 11.1 并行执行

**pytest-xdist**：
```bash
# 安装
pip install pytest-xdist

# 并行执行
pytest -n auto  # 自动检测 CPU 核心数
pytest -n 4     # 使用 4 个进程
```

### 11.2 测试稳定性提升

**使用稳定的定位器**：
- 优先使用 `data-testid` 或 `id`
- 避免使用易变的 class 名
- 避免使用索引定位器

**添加合理的等待**：
```python
# 等待元素可见
page.locator('#submit').wait_for(state="visible", timeout=10000)

# 等待页面加载完成
page.wait_for_load_state("networkidle")
```

**重试机制**：
```python
# conftest.py
@pytest.fixture(scope="session")
def browser_type_launch_args():
    return {
        "channel": "chrome",
    }

# pytest.ini
[pytest]
addopts = --reruns 2 --reruns-delay 1  # 失败重试2次，间隔1秒
```

### 11.3 执行时间优化

**减少不必要的等待**：
```python
# 不好的做法
time.sleep(5)  # 固定等待

# 好的做法
page.locator('#element').wait_for(state="visible")  # 智能等待
```

**批量操作**：
```python
# 不好的做法：逐个操作
for user in users:
    page.locator(f'#user-{user.id}').click()

# 好的做法：批量操作
page.evaluate("""
    users.forEach(user => {
        document.getElementById(`user-${user.id}`).click();
    });
""")
```

---

## 12. 最佳实践

### 12.1 信息收集检查清单

在请求 AI 帮助前，确保：

- [ ] 已获取实际的 HTML 元素代码
- [ ] 已确认元素的 id、name、type、class 等关键属性
- [ ] 已确认元素是否在 iframe 中
- [ ] 已确认元素是否是动态加载的
- [ ] 已尝试使用浏览器开发者工具查看元素
- [ ] 已尝试使用 Playwright Inspector 查看元素
- [ ] 如果可能，已获取前端源代码

### 12.2 定位器优先级

按稳定性排序（从高到低）：

1. **data-testid**（最推荐，测试专用）
2. **ID**
3. **name 属性**
4. **Role + Name**
5. **CSS 类选择器**
6. **文本定位器**（最后选择）

### 12.3 提示词结构

**好的提示词应该包含**：

```
1. 项目/场景背景
2. 实际 HTML 元素信息（最重要！）
3. 当前问题/需求
4. 具体要求
5. 约束条件（如"不要创建过多策略"）
```

### 12.4 避免的常见错误

❌ **不要只说**："帮我定位登录按钮"  
✅ **应该说**："帮我定位登录按钮，HTML 是 `<input id="submit" type="submit" value="登录">`"

❌ **不要假设**："应该是个 button 标签"  
✅ **应该提供**：实际的 HTML 代码

❌ **不要要求**："创建所有可能的定位策略"  
✅ **应该要求**："提供最精确的定位器，2-3 个备用方案"

### 12.5 实际案例中的好做法

以下是一个实际项目提示词中的**优秀实践**，值得学习和借鉴：

**案例**：日志中心UI自动化测试项目

```
新建一个日志中心UI自动化测试项目，使用nodejs+Playwright,
参照我的前端项目代码实现(paas-log目录下)，先整理好日志中心UI自动化测试项列表，
然后开发对应的自动化测试脚本，paas平台访问地址为：https://paas.belle.net.cn/，
访问paas平台后会跳转到内部SSO登录页，等待我扫码登录完成后即可以开始自动化测试
```

**✅ 做得好的地方**：

1. **明确技术栈**
   - ✅ 明确使用 `nodejs+Playwright`
   - ✅ 技术栈选择清晰，便于AI理解项目类型

2. **提供前端项目路径**（⭐ 最佳实践）
   - ✅ 提到 `paas-log目录下`
   - ✅ 这是文档中强调的**最佳实践**：提供前端项目路径，方便AI分析项目结构
   - 💡 **建议**：提供完整路径，如 `D:\projects\paas-log`

3. **明确测试目标**
   - ✅ 测试目标清晰：**日志中心**
   - ✅ 便于AI理解测试范围

4. **提供访问地址**
   - ✅ 明确测试环境地址：`https://paas.belle.net.cn/`
   - ✅ 便于AI理解测试环境

5. **说明特殊流程**（⭐ 重要）
   - ✅ 说明了SSO登录流程
   - ✅ 说明了需要等待扫码登录
   - ✅ 这是重要的业务逻辑信息
   - 💡 **建议**：补充登录成功的判断条件（如URL变化、特定元素出现）

6. **明确任务步骤**
   - ✅ 先整理测试项列表
   - ✅ 再开发测试脚本
   - ✅ 任务分解清晰

7. **提到参照前端代码**（⭐ 最佳实践）
   - ✅ 提到"参照我的前端项目代码实现"
   - ✅ 这是文档中强调的**最佳实践**：利用前端源代码

**💡 可以进一步优化的地方**：

- 补充前端框架信息（如Vue3、React等）
- 补充前端项目结构说明
- 详细说明SSO登录完成的判断条件
- 明确浏览器要求（如Chrome）
- 列出测试范围/功能模块
- 明确项目结构要求（如Page Object模式）
- 明确定位器优先级要求

**总结**：这个提示词已经包含了多个最佳实践，特别是**提供前端项目路径**和**说明特殊流程**，这些都是让AI生成高质量代码的关键信息。

---

## 13. 实际案例对比

### 13.1 ❌ 不好的提示词

```
帮我定位登录按钮，应该是个 button 标签，可能在表单里。
```

**问题**：
- 只有假设，没有实际信息
- AI 会创建大量可能的定位策略
- 效率低，容易失败

### 13.2 ✅ 好的提示词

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

## 14. 总结

### 14.1 核心原则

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

### 14.2 关键要点

- ✅ **获取实际元素信息**是最重要的步骤
- ✅ **使用开发者工具**是获取信息的最佳方式
- ✅ **前端源代码**提供最大的价值
- ✅ **提供完整上下文**可以让 AI 给出更准确的建议
- ❌ **不要基于假设**创建定位器
- ❌ **不要创建过多**无用的定位策略

### 14.3 快速参考

| 场景 | 关键信息 | 提示词模板 |
|------|---------|-----------|
| 新项目 | HTML 元素或源代码 | 模板 1 或 2 |
| 新增用例 | 相关元素信息 | 模板 3 |
| 定位失败 | 实际 HTML + 错误信息 | 模板 4 |
| 无 HTML | 先获取信息 | 模板 5 |

---

## 15. 团队协作

### 15.1 代码规范

**命名规范**：
- 测试文件：`test_*.py`
- 测试类：`Test*`
- 测试方法：`test_*`
- Page 类：`*Page`

**代码风格**：
- 使用 Page Object 模式
- 每个方法添加文档字符串
- 使用有意义的变量名
- 保持代码简洁

### 15.2 代码审查要点

**检查清单**：
- [ ] 使用了稳定的定位器（ID、data-testid）
- [ ] 添加了合理的等待
- [ ] 错误处理完善
- [ ] 代码符合项目规范
- [ ] 测试用例有清晰的描述

### 15.3 测试用例维护

**定期检查**：
- 定位器是否仍然有效
- 测试数据是否需要更新
- 测试场景是否完整
- 失败率是否过高

**更新策略**：
- 页面变化时及时更新定位器
- 使用最稳定的定位方式
- 保持测试用例的独立性

---

## 16. 修改历史

### 2026-03-13

**新增内容**：
- ✅ 添加"12.5 实际案例中的好做法"章节
  - 分析了日志中心项目的提示词案例
  - 总结了7个做得好的地方
  - 提供了优化建议

- ✅ 添加"2.1.3.1 前端项目与测试项目的组织方式"章节
  - 推荐完全分开的组织方式
  - 对比了三种组织方案的优缺点
  - 提供了决策建议表

**优化内容**：
- ✅ 将"7. 常见场景示例"改为"7. 常见场景的AI提示词示例"
  - 移除了手工编写的代码示例
  - 改为提供AI提示词模板
  - 更符合"AI辅助测试"的主题

- ✅ 将所有React示例改为Vue3示例
  - 更新了所有代码示例
  - 在提示词模板中添加了前端项目路径信息

**修复内容**：
- ✅ 修复了章节序号问题
  - 所有主章节添加了序号（1-16）
  - 统一了子章节的序号格式
  - 更新了目录链接

**文档结构**：
- 总章节数：16个主章节
- 文档行数：约1750行
- 涵盖内容：从项目初始化到团队协作的完整指导

---

**最后更新**：2026-03-13
