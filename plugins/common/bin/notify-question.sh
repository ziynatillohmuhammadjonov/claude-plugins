#!/usr/bin/env bash
# Notification hook: sends a system notification when Claude asks a question
# Receives JSON on stdin from Claude Code's Notification event

set -euo pipefail

INPUT=$(cat)
TITLE="Claude Code"
MESSAGE=$(echo "$INPUT" | jq -r '.message // "Claude is waiting for your input"')

# Truncate long messages for the notification
if [ ${#MESSAGE} -gt 200 ]; then
  MESSAGE="${MESSAGE:0:197}..."
fi

if command -v notify-send > /dev/null 2>&1; then
  # Linux (libnotify)
  notify-send -u normal -i dialog-question "$TITLE" "$MESSAGE"
elif command -v osascript > /dev/null 2>&1; then
  # macOS
  osascript -e "display notification \"$MESSAGE\" with title \"$TITLE\" sound name \"Glass\""
elif command -v powershell.exe > /dev/null 2>&1; then
  # WSL / Windows
  powershell.exe -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); \$n = New-Object System.Windows.Forms.NotifyIcon; \$n.Icon = [System.Drawing.SystemIcons]::Information; \$n.Visible = \$true; \$n.ShowBalloonTip(5000, '$TITLE', '$MESSAGE', 'Info')" 2>/dev/null
fi

echo '{"suppressOutput": true}'
