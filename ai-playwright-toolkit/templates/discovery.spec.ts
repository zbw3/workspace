/**
 * 页面元素提取脚本
 *
 * 用途：在有鉴权或无前端源码时，自动提取目标页面的可交互元素，
 *       输出到 pages/elements.json，供 /analyze-page 使用。
 *
 * 使用方法：
 * 1. 将目标页面路径填入 authPage.goto(...)
 * 2. 运行：npx playwright test tests/discovery.spec.ts
 * 3. 生成后运行：@pages/elements.json /analyze-page
 */

import { test } from '../fixtures/auth.fixture';
import * as fs from 'fs';
import * as path from 'path';

test('extract page elements', async ({ authPage }) => {
  // ✏️ 修改为你的目标页面路径
  await authPage.goto('/your-target-page');

  // 等待页面主要内容加载完成（按需调整选择器）
  await authPage.waitForLoadState('networkidle');

  const elements = await authPage.evaluate(() => {
    const selector = [
      'input',
      'button',
      'select',
      'textarea',
      'a[href]',
      '[data-testid]',
      '[role="button"]',
      '[role="tab"]',
      '[role="menuitem"]',
      '[role="checkbox"]',
      '[role="radio"]',
    ].join(', ');

    return Array.from(document.querySelectorAll(selector))
      .map((el) => {
        const rect = el.getBoundingClientRect();
        return {
          tag: el.tagName.toLowerCase(),
          id: el.id || null,
          name: el.getAttribute('name') || null,
          type: el.getAttribute('type') || null,
          testid: el.getAttribute('data-testid') || null,
          role: el.getAttribute('role') || null,
          placeholder: el.getAttribute('placeholder') || null,
          text: el.textContent?.trim().slice(0, 80) || null,
          href: el.getAttribute('href') || null,
          visible: rect.width > 0 && rect.height > 0,
          disabled: (el as HTMLInputElement).disabled || el.getAttribute('disabled') !== null,
        };
      })
      .filter((el) => el.visible) // 只保留可见元素
      .filter((el) => Object.values(el).some((v) => v !== null && v !== false));
  });

  // 确保输出目录存在
  const outputPath = path.resolve('pages/elements.json');
  fs.mkdirSync(path.dirname(outputPath), { recursive: true });
  fs.writeFileSync(outputPath, JSON.stringify(elements, null, 2));

  console.log(`✅ 提取完成：${elements.length} 个可交互元素 → pages/elements.json`);
});
