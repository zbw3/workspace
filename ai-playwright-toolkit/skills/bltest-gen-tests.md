请基于提供的页面分析报告生成 Playwright 测试代码。

默认使用 TypeScript，除非用户明确指定 Python。

---

## 生成规则

### Page Object 文件（`pages/[页面名].page.ts`）

- 严格使用分析报告「可用定位器清单」中的**首选定位器**，不自行创造新定位器
- 每个建议测试场景对应一个操作方法
- 动态元素的等待逻辑参考报告「动态/条件渲染元素」章节
- 不要过度封装，方法保持简单直接

### 测试用例文件（`tests/[页面名].spec.ts`）

- 覆盖分析报告「建议测试场景」中的所有场景
- 有动态加载的步骤必须加等待，不使用 `waitForTimeout` 固定等待
- 需要登录的测试使用 `auth.fixture.ts` 中的 `authPage`
- 每个 test 独立，不依赖其他 test 的执行顺序

---

## 等待规则

| 场景 | 正确写法 |
|------|---------|
| 等待元素出现 | `await expect(locator).toBeVisible()` |
| 等待元素消失 | `await expect(locator).toBeHidden()` |
| 等待页面跳转 | `await page.waitForURL('**/path')` |
| 等待按钮可点击 | `await expect(locator).toBeEnabled()` |

---

## 用户可追加的参数示例

用户可以在调用时追加说明，例如：
- "只生成登录成功和密码错误两个场景"
- "使用 Python"
- "不需要 auth fixture，测试页面无需登录"

请根据用户的追加说明调整生成内容。

---

生成完成后，直接将文件写入磁盘，并输出以下提示：

```
✅ 测试用例生成完成

生成文件：
- pages/[页面名].page.ts
- tests/[页面名].spec.ts

下一步：
npx playwright test tests/[页面名].spec.ts --headed

如果出现定位器失败，收集错误信息和实际 HTML 后运行 /bltest-fix-locator
```
