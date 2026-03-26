import json
import os

# 错误的写法
# file_path = os.path.join('D:', 'workspace', 'project-a-e2e', 'cookies', 'cookies.json')

# 正确的写法 - 方式1：使用完整的路径字符串
file_path = r'D:\workspace\project-a-e2e\cookies\cookies.json'

# 正确的写法 - 方式2：使用 os.path.join 但要包含根目录
file_path = os.path.join('D:\\', 'workspace', 'project-a-e2e', 'cookies', 'cookies.json')

# 正确的写法 - 方式3：使用 pathlib（最推荐）
from pathlib import Path
file_path = Path('D:/workspace/project-a-e2e/cookies/cookies.json')

with open(file_path, 'r', encoding='utf-8') as f:
    data = json.load(f)
    headers = {
        'Authorization': f'Bearer {data["accessToken"]}'
        # 其他 headers
    }