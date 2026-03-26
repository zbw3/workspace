项目初始化请使用脚本，不通过 AI 交互完成，减少不确定性。

请告知用户：

---

## 初始化方式已改为脚本

**Windows PowerShell**（在测试项目目录下执行）：

```powershell
\path\to\ai-playwright-toolkit\scripts\init-e2e.ps1 -Url http://your-app.com
```

**Mac / Linux**：

```bash
bash /path/to/ai-playwright-toolkit/scripts/init-e2e.sh http://your-app.com
```

脚本会自动完成：建目录 → 生成配置文件 → 复制模板 → npm install → playwright install chromium

---

完成后回到 Claude Code 运行：

```
/project:analyze-page
```

$ARGUMENTS
