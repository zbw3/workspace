# AI 辅助 UI 自动化测试 - 快速入门

**目标**：用 AI 在 30 分钟内跑通第一个 Playwright 测试。

**前置条件**：
- Node.js 18+
- Claude Code 已安装
- Skill 文件已部署（见 [`../skills/README.md`](../skills/README.md)）

---

## 步骤 1：初始化测试项目

**在系统终端（PowerShell）** 进入测试项目目录，执行初始化脚本：

```powershell
# Windows
& D:\ClaudeCode\ai-playwright-toolkit\scripts\init-e2e.ps1 -Url http://your-app.com
```

```bash
# Mac / Linux
bash /path/to/ai-playwright-toolkit/scripts/init-e2e.sh http://your-app.com
```

脚本自动完成：建目录 → 生成配置文件 → 复制模板 → `npm install` → `playwright install chromium`

**部署 Skill 文件**（同在系统终端执行，只需一次）：

```powershell
# Windows
mkdir -Force .claude\commands
cp D:\ClaudeCode\ai-playwright-toolkit\skills\*.md .claude\commands\
```

```bash
# Mac / Linux
mkdir -p .claude/commands
cp /path/to/ai-playwright-toolkit/skills/*.md .claude/commands/
```

---

## 步骤 2：分析目标页面

分析报告是后续所有测试用例的基础。根据你的情况选择分支：

---

### 分支 A：有前端源码

直接把页面组件传给 AI，或传入整个 views 目录：

```
@src/views/LoginView.vue /bltest-analyze-page
```

```
@src/ /bltest-analyze-page
分析登录页
```

> ⚠️ 项目使用了 Element Plus / Ant Design Vue 等组件库时，源码中的 `<el-button>` 等组件标签**不能**直接作为定位器。
> 此时需要配合 F12 确认实际渲染的 DOM 结构，或改用分支 B。

---

### 分支 B：无源码 / 页面需要鉴权

**适用场景**：纯前端构建产物、第三方系统、需要登录才能访问的页面。

**第一步**：将 `templates/discovery.spec.ts` 复制到 `tests/`，修改目标页面路径：

```typescript
// tests/discovery.spec.ts
await authPage.goto('/your-target-page');  // 修改这里
```

**第二步**：运行提取脚本（复用 auth.fixture 中的登录态，无需重新登录）：

```bash
npx playwright test tests/discovery.spec.ts
```

运行完成后 `pages/elements.json` 包含页面所有可交互元素。

**第三步**：传给 AI 生成分析报告：

```
@pages/elements.json /bltest-analyze-page
```

---

AI 输出 `pages/login.analysis.md`，包含可用定位器、动态元素条件、建议测试场景。

---

## 步骤 3：生成测试用例

```
@pages/login.analysis.md /bltest-gen-tests
```

AI 生成：
- `pages/login.page.ts` —— Page Object 类
- `tests/login.spec.ts` —— 测试用例

如需指定场景或框架：

```
@pages/login.analysis.md /bltest-gen-tests
只生成"正常登录"和"密码错误"两个场景，使用 Python
```

---

## 步骤 4：运行测试

```bash
npx playwright test          # 运行所有测试
npx playwright test --headed # 显示浏览器
npx playwright show-report   # 查看 HTML 报告
```

---

## 步骤 5：定位失败修复

测试失败时，收集以下信息后输入：

```
错误信息：[粘贴完整错误]
失败代码：[粘贴失败的那行代码]
实际 HTML：[F12 复制目标元素的 outerHTML]
/bltest-fix-locator
```

AI 先说明失败原因，再给出修正代码，不猜测。

> 💡 偶发失败通常是时序问题，必现失败通常是定位器错误，在错误信息里说明可帮助 AI 更快判断。

---

## 后续扩展

| 需求 | 参考资料 |
|------|---------|
| 更多页面和场景 | 重复步骤 2-3 |
| SSO 登录 / 登录态复用 | `AI_UI自动化测试入门指南_v2.md` Section 6.9、6.10 |
| 定位失败详细排查 | `AI测试_工作流与元素定位失败排查.md` |
| Skill 全局部署到团队 | `../skills/README.md` |

---

**最后更新**：2026-03-18
