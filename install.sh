#!/bin/bash
set -e

echo "🦞 OpenClaw Models UI - Installation Script"
echo "=============================================="
echo ""

# Detect OpenClaw installation
OPENCLAW_PATH=$(which openclaw 2>/dev/null || echo "")
if [ -z "$OPENCLAW_PATH" ]; then
    echo "❌ Error: OpenClaw not found in PATH"
    echo "   Please install OpenClaw first: npm install -g openclaw"
    exit 1
fi

# Resolve OpenClaw module directory
OPENCLAW_DIR=$(dirname $(dirname $(readlink -f "$OPENCLAW_PATH")))
DASHBOARD_JS="$OPENCLAW_DIR/lib/node_modules/openclaw/dist/control-ui/assets/index-CUH4Z8Vq.js"

if [ ! -f "$DASHBOARD_JS" ]; then
    echo "❌ Error: Dashboard JS not found at $DASHBOARD_JS"
    exit 1
fi

echo "✅ Found OpenClaw at: $OPENCLAW_DIR"
echo "✅ Dashboard JS: $DASHBOARD_JS"
echo ""

# Backup original Dashboard JS
BACKUP_FILE="${DASHBOARD_JS}.backup-$(date +%s)"
if [ ! -f "${DASHBOARD_JS}.backup-original" ]; then
    echo "📦 Creating backup: ${DASHBOARD_JS}.backup-original"
    cp "$DASHBOARD_JS" "${DASHBOARD_JS}.backup-original"
fi

# Check if already patched
if grep -q "models-iframe" "$DASHBOARD_JS" 2>/dev/null; then
    echo "⚠️  Dashboard already patched. Skipping injection."
else
    echo "🔧 Injecting Models menu into Dashboard..."
    
    # Inject menu item, route, icon, and iframe logic
    # This uses the same modifications you already have
    
    # Add "models" to tabs array (finding the correct position)
    sed -i 's/\["overview","channels","instances","sessions",/["overview","channels","instances","sessions","models",/g' "$DASHBOARD_JS"
    
    # Add route mapping
    sed -i 's/sessions:"\/sessions",/sessions:"\/sessions",models:"\/models",/g' "$DASHBOARD_JS"
    
    # Add icon mapping
    sed -i 's/case"sessions":return"users"/case"sessions":return"users";case"models":return"zap"/g' "$DASHBOARD_JS"
    
    # Add title mapping
    sed -i 's/case"sessions":return"Sessions"/case"sessions":return"Sessions";case"models":return"Models"/g' "$DASHBOARD_JS"
    
    # Inject iframe rendering logic into zi(e) function
    sed -i 's/async function zi(e){if(e\.tab==="overview"/async function zi(e){if(e.tab==="models"){const c=document.querySelector("main")||document.body;if(c){c.style.position="relative";let f=document.getElementById("models-iframe");if(!f){f=document.createElement("iframe");f.id="models-iframe";f.style="position:absolute;top:0;left:0;width:100%;height:100%;border:none;z-index:99;background:transparent";c.appendChild(f)}f.src="\/models";f.style.display="block"}}else{const f=document.getElementById("models-iframe");f\&\&(f.style.display="none")}if(e.tab==="overview"/g' "$DASHBOARD_JS"
    
    echo "✅ Dashboard patched successfully"
fi

echo ""
echo "🚀 Starting Models UI backend server..."

# Get current directory
PLUGIN_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Check if pm2 is available
if command -v pm2 &> /dev/null; then
    echo "   Using PM2 for process management..."
    pm2 delete openclaw-models-ui 2>/dev/null || true
    pm2 start "$PLUGIN_DIR/server.js" --name openclaw-models-ui
    pm2 save
    echo "✅ Server started with PM2 (will auto-restart on reboot)"
else
    echo "   PM2 not found. Starting server in background..."
    nohup node "$PLUGIN_DIR/server.js" > /tmp/openclaw-models-ui.log 2>&1 &
    echo $! > /tmp/openclaw-models-ui.pid
    echo "✅ Server started (PID: $(cat /tmp/openclaw-models-ui.pid))"
    echo "   Log: /tmp/openclaw-models-ui.log"
fi

echo ""
echo "=============================================="
echo "✅ Installation Complete!"
echo ""
echo "📌 Next Steps:"
echo "   1. Restart OpenClaw Gateway:"
echo "      openclaw gateway restart"
echo ""
echo "   2. Open Dashboard and click Models in Control section"
echo ""
echo "🔗 Models UI running at: http://127.0.0.1:8085"
echo "🔗 Integrated in Dashboard at: http://127.0.0.1:18789/models"
echo ""
