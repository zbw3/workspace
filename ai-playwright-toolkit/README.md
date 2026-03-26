# AI Playwright Toolkit

AI 辅助 UI 自动化测试工具集，帮助团队用 Claude Code 快速搭建和维护 Playwright 测试项目。

---

## 前置条件

- Node.js 18+（[下载](https://nodejs.org)）
- Claude Code 已安装（`npm install -g @anthropic-ai/claude-code`）
- Chrome 浏览器已安装

---

## 快速部署（三步）

### 第一步：解压工具包

将 `ai-playwright-toolkit` 解压到本地，与测试项目**平级存放**：

```
D:\workspace\
├── ai-playwright-toolkit\    ← 工具包
├── project-a-e2e\            ← 测试项目 A
└── project-b-e2e\            ← 测试项目 B
```

### 第二步：新建测试项目目录，运行初始化脚本

```powershell
# Windows
mkdir D:\workspace\project-a-e2e
cd D:\workspace\project-a-e2e
& D:\workspace\ai-playwright-toolkit\scripts\init-e2e.ps1 -Url http://your-app.com -ProjectName project-a-e2e
```

```bash
# Mac / Linux
mkdir ~/workspace/project-a-e2e
cd ~/workspace/project-a-e2e
bash ~/workspace/ai-playwright-toolkit/scripts/init-e2e.sh http://your-app.com project-a-e2e
```

脚本自动完成：建目录 → 生成配置文件 → 部署 Skill → 安装依赖 → 启动 Claude Code

### 第三步：在 Claude Code 中分析目标页面

根据你的情况选择输入方式：

**方式 A：有前端源码**（直接传组件文件或目录）

```
@src/views/LoginView.vue /bltest-analyze-page
```

```
@src/ /bltest-analyze-page
分析登录页
```

**方式 B：无源码 / 页面需要登录才能访问**（先用 discovery 脚本提取元素）

```bash
# 1. 修改 tests/discovery.spec.ts 中的目标页面路径，然后运行：
npx playwright test tests/discovery.spec.ts

# 2. 提取完成后传给 AI：
```

```
@pages/elements.json /bltest-analyze-page
```

> ⚠️ 使用了 Element Plus / Ant Design Vue 等组件库时，方式 A 源码中的组件标签（如 `<el-button>`）不能直接作为定位器，建议改用方式 B 或配合 F12 确认实际 DOM。

---

## Skill 命令一览

| 命令 | 入参 | 用途 |
|------|------|------|
| `/bltest-analyze-page` | `@src/页面.vue` 或 `@pages/elements.json` | 分析页面元素，输出定位器报告 |
| `/bltest-gen-tests` | `@pages/xxx.analysis.md` | 基于报告生成 Page Object + 测试用例 |
| `/bltest-fix-locator` | 错误信息 + 实际 HTML | 分析定位失败原因并修复 |

---

## 推荐目录结构

```
D:\workspace\
├── ai-playwright-toolkit\        ← 工具包（只维护，不放业务代码）
│   ├── scripts\
│   │   ├── init-e2e.ps1          # Windows 初始化脚本
│   │   └── init-e2e.sh           # Mac / Linux 初始化脚本
│   ├── skills\                   # Skill 源文件
│   ├── templates\                # 模板文件
│   └── docs\                     # 参考文档
│
├── project-a-e2e\                ← 测试项目 A（独立）
├── project-b-e2e\                ← 测试项目 B（独立）
└── project-c-e2e\                ← 测试项目 C（独立）
```

---

## 全局部署（团队推广）

全局部署后所有项目无需 `project:` 前缀，直接用 `/bltest-analyze-page` 调用。

**Windows PowerShell**：
```powershell
mkdir -Force "$env:USERPROFILE\.claude\commands"
cp D:\workspace\ai-playwright-toolkit\skills\*.md "$env:USERPROFILE\.claude\commands\"
```

**Mac / Linux**：
```bash
mkdir -p ~/.claude/commands
cp ~/workspace/ai-playwright-toolkit/skills/*.md ~/.claude/commands/
```

---

## 操作对照表

| 操作 | 在哪里执行 |
|------|-----------|
| 运行初始化脚本 | 系统终端（PowerShell / Terminal）|
| 运行 Playwright 测试 | 系统终端 |
| `/bltest-analyze-page` 等命令 | **Claude Code 终端** |
| 传入源码 `@src/...` | **Claude Code 终端** |
