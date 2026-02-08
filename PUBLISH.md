# 发布到 GitHub 指南

## 1. 保存截图

把刚才的截图保存为：
```
screenshots/models-ui-main.png
```

你可以用这个命令（如果图片已在剪贴板）：
```bash
# Linux (需要 xclip)
xclip -selection clipboard -t image/png -o > screenshots/models-ui-main.png

# 或者直接用浏览器右键保存图片
```

然后提交：
```bash
git add screenshots/models-ui-main.png
git commit -m "Add screenshot"
```

## 2. 创建 GitHub 仓库

1. 去 https://github.com/new
2. 仓库名：`openclaw-models-ui`
3. 描述：`Visual model priority manager for OpenClaw Gateway`
4. 选择 **Public**
5. **不要**勾选 "Initialize with README"（我们已经有了）
6. 点击 **Create repository**

## 3. 推送代码

复制 GitHub 给你的命令，或者手动执行：

```bash
cd /home/zhangwansen/openclaw-models-ui

# 添加远程仓库（替换成你的用户名）
git remote add origin https://github.com/你的GitHub用户名/openclaw-models-ui.git

# 重命名分支为 main（GitHub 新标准）
git branch -M main

# 推送
git push -u origin main
```

## 4. 完成！

访问你的仓库：
```
https://github.com/你的GitHub用户名/openclaw-models-ui
```

检查：
- ✅ README 显示正常
- ✅ 截图能正常加载
- ✅ LICENSE 文件存在
- ✅ 安装说明清晰

## 5. 可选：创建 Release

在 GitHub 仓库页面：
1. 点击 **Releases** → **Create a new release**
2. Tag: `v1.0.0`
3. Title: `OpenClaw Models UI v1.0.0`
4. Description: 
   ```
   Initial release of OpenClaw Models UI plugin.
   
   Features:
   - Drag-and-drop model priority management
   - Visual provider authentication status
   - Native Dashboard integration
   - One-click API key configuration
   ```
5. 点击 **Publish release**

## 6. 分享

发布后可以分享到：
- OpenClaw Discord 社区
- Reddit r/selfhosted
- Hacker News (Show HN)
- 你的社交媒体

安装链接：
```bash
git clone https://github.com/你的用户名/openclaw-models-ui.git
cd openclaw-models-ui
./install.sh
```
