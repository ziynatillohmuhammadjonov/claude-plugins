#!/usr/bin/env bash
# Notification hook: sends a system notification with a sound when Claude needs the user
# Receives JSON on stdin from Claude Code's Notification event
# In tmux nothing is sent while the user is looking at this very pane
# CLAUDE_NOTIFY_SOUND: path to another sound file (Linux), or "off"

set -euo pipefail

INPUT=$(cat)
TITLE="Claude Code"

field() {
  if command -v jq > /dev/null 2>&1; then
    jq -r --arg k "$1" '.[$k] // empty' <<< "$INPUT" 2>/dev/null || true
  elif command -v node > /dev/null 2>&1; then
    node -e 'console.log(JSON.parse(require("fs").readFileSync(0, "utf8"))[process.argv[1]] ?? "")' "$1" <<< "$INPUT" 2>/dev/null || true
  fi
}

# Plays the first sound file that exists, with the first player that works
play_sound() {
  local file player
  [ "${CLAUDE_NOTIFY_SOUND:-}" != off ] || return 0
  for file in "${CLAUDE_NOTIFY_SOUND:-}" \
    "/usr/share/sounds/freedesktop/stereo/$1.oga" \
    /usr/share/sounds/freedesktop/stereo/message-new-instant.oga; do
    [ -f "$file" ] || continue
    for player in paplay pw-play "ffplay -nodisp -autoexit -loglevel quiet"; do
      command -v "${player%% *}" > /dev/null 2>&1 || continue
      # shellcheck disable=SC2086 # the player's options are separate words
      timeout 4 $player "$file" > /dev/null 2>&1 < /dev/null && return 0
    done
    return 0
  done
}

# True when this pane is the one on screen and its terminal window has the keyboard focus.
# The terminal tells tmux about the focus only with `set -g focus-events on`; without that option,
# outside tmux or on any error the answer is no, so that no question is missed.
user_is_here() {
  [ -n "${TMUX:-}" ] && [ -n "${TMUX_PANE:-}" ] || return 1
  [ "$(timeout 2 tmux show-options -gv focus-events 2> /dev/null)" = on ] || return 1
  [ "$(timeout 2 tmux display-message -p -t "$TMUX_PANE" '#{window_active}#{pane_active}' 2> /dev/null)" = 11 ] || return 1
  timeout 2 tmux list-clients -t "$TMUX_PANE" -F ',#{client_flags},' 2> /dev/null | grep ',focused,' > /dev/null
}
if user_is_here; then
  echo '{"suppressOutput": true}'
  exit 0
fi

MESSAGE=$(field message)
MESSAGE="${MESSAGE:-Claude is waiting for your input}"

# Claude is blocked until the user answers: a critical notification stays on
# screen until closed, and desktops show it in "Do not disturb" mode too
case "$(field notification_type)" in
  permission_prompt | elicitation_dialog | agent_needs_input)
    URGENCY=critical
    SOUND=window-attention
    ;;
  *)
    URGENCY=normal
    SOUND=message-new-instant
    ;;
esac

# Truncate long messages for the notification
if [ ${#MESSAGE} -gt 200 ]; then
  MESSAGE="${MESSAGE:0:197}..."
fi

if command -v notify-send > /dev/null 2>&1; then
  # Linux (libnotify)
  timeout 3 notify-send -a "$TITLE" -u "$URGENCY" -i dialog-question -- "$TITLE" "$MESSAGE" > /dev/null 2>&1 || true
  play_sound "$SOUND"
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
