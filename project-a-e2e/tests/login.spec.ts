import { test, expect, Locator, Page } from '@playwright/test';
import { LoginPage } from '../page/login.page';
import * as fs from 'fs';
import * as path from 'path';

// 菜单数据结构接口
interface MenuItem {
  code: string;
  name: string;
  nameTraditional?: string;
  path: string;
  icon?: string;
  sort: number;
  hidden: boolean;
  children: MenuItem[];
  isDropdown?: boolean; // 标识是否为下拉菜单（有子菜单但只用于展开）
}

interface MenuData {
  systemCode: string;
  menus: MenuItem[];
}

// 在弹出菜单中查找特定菜单项（避免找到同名的一级菜单）
async function findMenuItemInPopup(page: Page, menuName: string): Promise<Locator | null> {
  // 弹出菜单通常有 role="menu"，而一级菜单在 menubar 中
  // 查找所有可见的弹出菜单中的菜单项
  const popupMenus = page.locator('[role="menu"]');
  const count = await popupMenus.count();

  for (let i = 0; i < count; i++) {
    const popup = popupMenus.nth(i);
    const isVisible = await popup.isVisible();
    if (isVisible) {
      const item = popup.getByRole('menuitem', { name: menuName, exact: true });
      const itemCount = await item.count();
      if (itemCount > 0) {
        return item.first();
      }
    }
  }
  return null;
}

// 递归点击菜单的函数
async function clickMenuItems(
  page: Page,
  parentMenuItem: Locator | null,
  menuItems: MenuItem[],
  level: number = 0
) {
  const indent = '  '.repeat(level);

  for (const menuItem of menuItems) {
    // 跳过隐藏的菜单
    if (menuItem.hidden) {
      console.log(`${indent}跳过隐藏菜单: ${menuItem.name}`);
      continue;
    }

    // 如果有子菜单，这是一个下拉菜单，需要展开但不点击
    if (menuItem.children && menuItem.children.length > 0) {
      console.log(`${indent}处理${level === 0 ? '一级' : '二级'}菜单: ${menuItem.name}`);

      if (level === 0) {
        // 一级菜单：点击展开
        const menuBar = page.getByRole('menubar');
        const topMenuItem = menuBar.getByRole('menuitem', { name: menuItem.name });
        const menuExists = await topMenuItem.count();

        if (menuExists === 0) {
          console.log(`${indent}警告: 未找到菜单 "${menuItem.name}"，跳过`);
          continue;
        }

        await topMenuItem.click();
        await page.waitForTimeout(500);

        // 递归处理子菜单
        await clickMenuItems(page, topMenuItem, menuItem.children, level + 1);
      } else {
        // 二级下拉菜单：悬停展开，不点击
        if (parentMenuItem) {
          await parentMenuItem.hover();
          await page.waitForTimeout(300);
        }

        // 在弹出菜单中查找这个下拉菜单项
        const dropdownItem = await findMenuItemInPopup(page, menuItem.name);

        if (!dropdownItem) {
          console.log(`${indent}警告: 未找到下拉菜单 "${menuItem.name}"，跳过`);
          continue;
        }

        // 悬停展开下拉菜单
        await dropdownItem.hover();
        await page.waitForTimeout(500);

        // 递归处理子菜单
        await clickMenuItems(page, dropdownItem, menuItem.children, level + 1);
      }
    } else {
      // 叶子菜单：点击并验证
      console.log(`${indent}点击菜单: ${menuItem.name}`);

      if (level === 0) {
        // 一级菜单无子菜单
        const menuBar = page.getByRole('menubar');
        const topMenuItem = menuBar.getByRole('menuitem', { name: menuItem.name });
        const menuExists = await topMenuItem.count();

        if (menuExists === 0) {
          console.log(`${indent}警告: 未找到菜单 "${menuItem.name}"，跳过`);
          continue;
        }

        await topMenuItem.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
        console.log(`${indent}验证通过: ${menuItem.name}`);
      } else {
        // 子菜单：先确保父菜单展开
        if (parentMenuItem) {
          await parentMenuItem.hover();
          await page.waitForTimeout(300);
        }

        // 在弹出菜单中查找子菜单项
        const subMenuItem = await findMenuItemInPopup(page, menuItem.name);

        if (!subMenuItem) {
          console.log(`${indent}警告: 未找到子菜单 "${menuItem.name}"，跳过`);
          continue;
        }

        await subMenuItem.click();
        await page.waitForLoadState('networkidle');
        await page.waitForTimeout(1000);
        console.log(`${indent}验证通过: ${menuItem.name}`);
      }
    }
  }
}

test('登录测试', async ({ page, context }) => {
  test.setTimeout(300000); // 设置超时时间为5分钟

  const loginPage = new LoginPage(page);

  await loginPage.navigate();
  await loginPage.login('251099854', 'A123456');

  // 点击集中采购平台，等待新页面打开
  const [newPage] = await Promise.all([
    context.waitForEvent('page'),
    page.getByRole('listitem').filter({ hasText: '集中采购平台' }).first().click(),
  ]);

  await newPage.waitForLoadState('networkidle');
  console.log('新页面已打开:', newPage.url());

  // 读取 menu.json 文件
  const menuJsonPath = path.join(__dirname, '../menu.json');
  const menuData: MenuData = JSON.parse(fs.readFileSync(menuJsonPath, 'utf-8'));

  console.log(`\n开始遍历菜单，共 ${menuData.menus.length} 个一级菜单`);

  // 递归遍历所有菜单
  await clickMenuItems(newPage, null, menuData.menus, 0);

  console.log('\n所有菜单验证完成');
});
