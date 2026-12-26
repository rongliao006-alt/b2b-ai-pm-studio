#!/bin/zsh
# B2B AI PM Studio — macOS 雙擊一鍵啟動器

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR" || exit 1

PORT="${PORT:-3456}"
URL="http://127.0.0.1:${PORT}"

# 確保能找到透過 Homebrew / nvm / fnm 安裝的 node
export PATH="/opt/homebrew/bin:/usr/local/bin:$HOME/.nvm/versions/node/$(ls "$HOME/.nvm/versions/node" 2>/dev/null | tail -n 1)/bin:$PATH"

# 若本機工作台已在背景運行，直接打開瀏覽器即可
if curl -fsS "${URL}/api/health" >/dev/null 2>&1; then
  echo "✅ 偵測到 B2B AI PM Studio 已在運行中，正在開啟瀏覽器..."
  open "${URL}"
  exit 0
fi

# 若尚未建置前端檔案，自動執行一次 build
if [ ! -f "${SCRIPT_DIR}/dist/index.html" ]; then
  echo "⚙️  尚未找到編譯檔案，正在自動建置前端..."
  npm run build || exit 1
fi

echo "🚀 正在啟動 B2B AI PM Studio（關閉此視窗將停止本機伺服器）..."
node "${SCRIPT_DIR}/server.mjs"
