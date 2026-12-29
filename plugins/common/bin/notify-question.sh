#!/usr/bin/env bash
# Notification hook: sends a system notification when Claude asks a question
# Receives JSON on stdin from Claude Code's Notification event

set -euo pipefail

INPUT=$(cat)
TITLE="Claude Code"
MESSAGE=""
if command -v jq > /dev/null 2>&1; then
  MESSAGE=$(jq -r '.message // empty' <<< "$INPUT" 2>/dev/null) || true
elif command -v node > /dev/null 2>&1; then
  MESSAGE=$(node -e 'console.log(JSON.parse(require("fs").readFileSync(0, "utf8")).message ?? "")' <<< "$INPUT" 2>/dev/null) || true
fi
MESSAGE="${MESSAGE:-Claude is waiting for your input}"

# Truncate long messages for the notification
if [ ${#MESSAGE} -gt 200 ]; then
  MESSAGE="${MESSAGE:0:197}..."
fi

if command -v notify-send > /dev/null 2>&1; then
  # Linux (libnotify)
  notify-send -u normal -i dialog-question -- "$TITLE" "$MESSAGE" || true
elif command -v osascript > /dev/null 2>&1; then
  # macOS
  osascript -e 'on run argv' \
    -e 'display notification (item 2 of argv) with title (item 1 of argv) sound name "Glass"' \
    -e 'end run' "$TITLE" "$MESSAGE" > /dev/null || true
elif command -v powershell.exe > /dev/null 2>&1; then
  # WSL / Windows (double single quotes for the PowerShell string)
  Q="'"
  MESSAGE="${MESSAGE//$Q/$Q$Q}"
  powershell.exe -Command "[System.Reflection.Assembly]::LoadWithPartialName('System.Windows.Forms'); \$n = New-Object System.Windows.Forms.NotifyIcon; \$n.Icon = [System.Drawing.SystemIcons]::Information; \$n.Visible = \$true; \$n.ShowBalloonTip(5000, '$TITLE', '$MESSAGE', 'Info')" > /dev/null 2>&1 || true
fi

echo '{"suppressOutput": true}'
