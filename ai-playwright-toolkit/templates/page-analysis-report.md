# 页面分析报告模板

> 使用说明：运行 `/analyze-page` 后 AI 会自动生成此格式的报告。
> 也可手动填写，保存为 `pages/[页面名].analysis.md`。

---

# 页面分析报告 - [页面名称]

**页面路径**：[如 /login]
**分析时间**：[YYYY-MM-DD]
**数据来源**：[前端源码 / 实际 DOM / 两者结合]

## 1. 可用定位器清单

| 元素描述 | 首选定位器 | 备用定位器 | 元素类型 |
|---------|-----------|-----------|---------|
| 用户名输入框 | `[data-testid="username-input"]` | `#username` | input |
| 密码输入框 | `[data-testid="password-input"]` | `#password` | input |
| 提交按钮 | `[data-testid="login-submit-btn"]` | `#submit_name_password` | button/input |

## 2. 动态 / 条件渲染元素

| 元素描述 | 出现条件 | 消失条件 | 定位器 |
|---------|---------|---------|-------|
| 加载动画 | 点击提交后 | API 返回后 | `[data-testid="loading-spinner"]` |
| 用户名错误提示 | username 为空时提交 | 重新输入后 | `[data-testid="username-error"]` |
| 通用错误提示 | API 返回失败 | 下次提交时 | `[data-testid="general-error"]` |

## 3. 业务逻辑

- **前端校验规则**：username 为空时不发 API，直接显示 username-error
- **提交流程**：点击提交 → loading=true（按钮禁用）→ 调用 API → loading=false
- **成功处理**：跳转到 /dashboard
- **失败处理**：显示 general-error，页面留在 /login

## 4. 路由信息

- **当前页路径**：/login
- **操作后跳转**：/dashboard（登录成功后）

## 5. 建议测试场景

1. ✅ 正常登录：填写正确账号密码 → 验证跳转到 /dashboard
2. ✅ 用户名为空：不填用户名提交 → 验证 username-error 出现，不发 API
3. ✅ 密码错误：填写错误密码 → 验证 general-error 出现
4. ✅ 提交过程中：验证按钮 disabled 且 loading-spinner 可见
5. ✅ 失败后重试：验证 general-error 消失，可重新提交
