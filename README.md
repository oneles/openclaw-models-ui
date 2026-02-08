# OpenClaw Models UI

**English** | [中文](./README_CN.md)

🦞 A visual model priority manager for OpenClaw Gateway Dashboard.

![Models UI Screenshot](./screenshots/models-ui-main.png)

> **Drag-and-drop model priority management with native OpenClaw Dashboard integration**

## Features

- ✅ **Drag-and-drop priority ordering** for model fallback chains
- ✅ **Provider-first browsing** - click a provider to see its models
- ✅ **Visual authentication status** - green dot = ready, orange = needs API key
- ✅ **One-click API key configuration** for providers
- ✅ **Native Dashboard integration** - looks and feels like OpenClaw's built-in UI
- ✅ **Real-time config sync** with Gateway

## Installation

### Prerequisites

- OpenClaw Gateway installed and running
- Node.js 18+ 
- Linux/macOS (Windows WSL should work)

### Quick Install

```bash
# Clone this repository
git clone https://github.com/YOUR_USERNAME/openclaw-models-ui.git
cd openclaw-models-ui

# Run the installer
./install.sh

# Restart OpenClaw Gateway
openclaw gateway restart
```

The installer will:
1. Detect your OpenClaw installation
2. Inject the Models menu into your Dashboard
3. Start the backend server on port 8085
4. Configure auto-start (via PM2 if available)

## Usage

1. Open OpenClaw Dashboard: `http://127.0.0.1:18789`
2. Navigate to **Control → Models** in the sidebar
3. Click a provider to browse its models
4. Drag models to reorder priority (top = primary, rest = fallbacks)
5. Click **Save Configuration** to apply changes

### Authentication

When clicking a model from a provider that needs API keys:
- **Google Antigravity**: Opens OAuth flow in new tab
- **Other providers**: Shows modal to enter API key

## Architecture

```
┌─────────────────────────────────────┐
│   OpenClaw Gateway Dashboard        │
│   (http://127.0.0.1:18789)          │
│                                     │
│   ┌─────────────────────────────┐   │
│   │   Models Tab (iframe)       │   │
│   │   → /models                 │   │
│   └─────────────────────────────┘   │
└─────────────────────────────────────┘
                 │
                 │ iframe src="/models"
                 ▼
┌─────────────────────────────────────┐
│   Models UI Backend                 │
│   (http://127.0.0.1:8085)           │
│                                     │
│   • Serves model-config.html        │
│   • Proxies to Gateway RPC          │
│   • Caches model list (60s)         │
└─────────────────────────────────────┘
                 │
                 │ RPC calls
                 ▼
┌─────────────────────────────────────┐
│   OpenClaw Gateway RPC              │
│   • config.get                      │
│   • config.patch                    │
│   • models.list                     │
│   • status (auth info)              │
└─────────────────────────────────────┘
```

## Files

- `server.js` - Backend server (port 8085)
- `model-config.html` - Frontend UI
- `install.sh` - Installation script
- `package.json` - NPM metadata

## Uninstall

```bash
# Stop the server
pm2 delete openclaw-models-ui  # if using PM2
# or
kill $(cat /tmp/openclaw-models-ui.pid)

# Restore original Dashboard
OPENCLAW_DIR=$(dirname $(dirname $(readlink -f $(which openclaw))))
DASHBOARD_JS="$OPENCLAW_DIR/lib/node_modules/openclaw/dist/control-ui/assets/index-CUH4Z8Vq.js"
cp "${DASHBOARD_JS}.backup-original" "$DASHBOARD_JS"

# Restart Gateway
openclaw gateway restart
```

## Development

To modify the UI:

1. Edit `model-config.html`
2. Restart server: `pm2 restart openclaw-models-ui`
3. Hard-refresh browser (Ctrl+F5)

API endpoints are defined in `server.js`:
- `GET /` - Serves HTML
- `POST /api/status` - Gateway status + auth info
- `POST /api/models.list` - All available models
- `POST /api/auth.set` - Configure provider API key
- `POST /api/config.patch` - Update model priority

## Compatibility

Tested with:
- OpenClaw v1.x
- Node.js 18, 20, 22

## Contributing

PRs welcome! Please:
- Test on a clean OpenClaw install
- Follow existing code style
- Update README if adding features

## License

MIT

## Screenshots

### Main Interface
![Models Management Interface](./screenshots/models-ui-main.png)

The interface shows:
- **Left Panel**: Drag-and-drop priority ordering (primary model at top)
- **Right Panel**: Provider selection and model catalog
- **Status Indicators**: Green = authenticated, Orange = needs API key
- **Native Styling**: Matches OpenClaw Dashboard design language

## Credits

Built for the OpenClaw community 🦞
