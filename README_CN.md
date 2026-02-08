# OpenClaw Models UI

[English](./README.md) | **中文**

🦞 OpenClaw Gateway Dashboard 的可视化模型优先级管理器

![界面截图](./screenshots/models-ui-main.png)

> **拖拽式模型优先级管理，原生集成 OpenClaw Dashboard**

## ✨ 功能特性

- ✅ **拖拽排序** - 直观调整模型优先级（首选模型和备用链）
- ✅ **厂商分类浏览** - 点击厂商查看其模型列表，700+ 模型不再眼花
- ✅ **认证状态可视化** - 绿点 = 已认证可用，黄点 = 需要配置 API Key
- ✅ **一键配置 API Key** - 弹窗输入，自动保存
- ✅ **原生 UI 风格** - 外观和 OpenClaw Dashboard 完全一致
- ✅ **实时同步** - 配置自动与 Gateway 同步

## 📦 安装

### 前置条件

- 已安装并运行 OpenClaw Gateway
- Node.js 18+
- Linux/macOS（Windows WSL 应该也能用）

### 快速安装

```bash
# 克隆仓库
git clone https://github.com/oneles/openclaw-models-ui.git
cd openclaw-models-ui

# 运行安装脚本
./install.sh

# 重启 OpenClaw Gateway
openclaw gateway restart
```

安装脚本会自动：
1. 检测 OpenClaw 安装路径
2. 注入 Models 菜单到 Dashboard
3. 在 8085 端口启动后端服务
4. 配置自动启动（如果有 PM2）

## 🚀 使用方法

1. 打开 OpenClaw Dashboard：`http://127.0.0.1:18789`
2. 在左侧导航栏找到 **Control → Models**
3. 点击任意厂商查看其模型
4. 拖动模型卡片调整优先级（顶部 = 首选，其余 = 备用）
5. 点击 **Save Configuration** 保存配置

### 关于认证

点击需要认证的模型时：
- **Google Antigravity**：自动跳转 OAuth 登录页面
- **其他厂商**：弹窗输入 API Key

## 🏗️ 架构

```
┌─────────────────────────────────────┐
│   OpenClaw Gateway Dashboard        │
│   (http://127.0.0.1:18789)          │
│                                     │
│   ┌─────────────────────────────┐   │
│   │   Models 标签页 (iframe)    │   │
│   │   → /models                 │   │
│   └─────────────────────────────┘   │
└─────────────────────────────────────┘
                 │
                 │ iframe 加载
                 ▼
┌─────────────────────────────────────┐
│   Models UI 后端                    │
│   (http://127.0.0.1:8085)           │
│                                     │
│   • 提供 model-config.html          │
│   • 代理 Gateway RPC 调用           │
│   • 缓存模型列表（60秒）            │
└─────────────────────────────────────┘
                 │
                 │ RPC 调用
                 ▼
┌─────────────────────────────────────┐
│   OpenClaw Gateway RPC              │
│   • config.get                      │
│   • config.patch                    │
│   • models.list                     │
│   • status (认证信息)               │
└─────────────────────────────────────┘
```

## 📁 文件说明

| 文件 | 说明 |
|------|------|
| `server.js` | 后端服务（8085 端口）|
| `model-config.html` | 前端界面 |
| `install.sh` | 安装脚本 |
| `package.json` | NPM 元数据 |

## 🗑️ 卸载

```bash
# 停止服务
pm2 delete openclaw-models-ui  # 如果用 PM2
# 或者
kill $(cat /tmp/openclaw-models-ui.pid)

# 恢复原版 Dashboard
OPENCLAW_DIR=$(dirname $(dirname $(readlink -f $(which openclaw))))
DASHBOARD_JS="$OPENCLAW_DIR/lib/node_modules/openclaw/dist/control-ui/assets/index-CUH4Z8Vq.js"
cp "${DASHBOARD_JS}.backup-original" "$DASHBOARD_JS"

# 重启 Gateway
openclaw gateway restart
```

## 🧪 兼容性

已测试：
- OpenClaw v1.x
- Node.js 18, 20, 22

## 🤝 贡献

欢迎 PR！请：
- 在干净的 OpenClaw 环境测试
- 遵循现有代码风格
- 如有新功能请更新 README

## 📄 许可证

MIT

## 🦞 致谢

为 OpenClaw 社区而生 ❤️
