#!/bin/zsh
set -eu

repo_root="${0:A:h:h}"
agent_dir="$HOME/Library/LaunchAgents"
log_dir="$HOME/Library/Logs"
agent_file="$agent_dir/io.github.daniel0915.portfolio-chat.plist"
uv_bin="${UV_BIN:-$HOME/.local/bin/uv}"

mkdir -p "$agent_dir" "$log_dir"
cat > "$agent_file" <<EOF
<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
  <key>Label</key><string>io.github.daniel0915.portfolio-chat</string>
  <key>ProgramArguments</key><array>
    <string>$uv_bin</string><string>run</string><string>--project</string><string>$repo_root/chatbot</string>
    <string>uvicorn</string><string>chatbot.app:app</string>
    <string>--host</string><string>127.0.0.1</string><string>--port</string><string>8765</string>
  </array>
  <key>WorkingDirectory</key><string>$repo_root</string>
  <key>RunAtLoad</key><true/>
  <key>KeepAlive</key><true/>
  <key>StandardOutPath</key><string>$log_dir/portfolio-chat.log</string>
  <key>StandardErrorPath</key><string>$log_dir/portfolio-chat-error.log</string>
</dict></plist>
EOF

launchctl bootout "gui/$(id -u)" "$agent_file" 2>/dev/null || true
launchctl bootstrap "gui/$(id -u)" "$agent_file"
echo "Installed and started $agent_file"
