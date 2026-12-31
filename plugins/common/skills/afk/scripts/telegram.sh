#!/usr/bin/env bash
# Sends AFK messages to the user's own Telegram bot. No server: one HTTPS request per message.
#   telegram.sh setup        asks for the bot token, finds the chat, saves both
#   telegram.sh send <text>  exits with 3 when it is not set up
#   telegram.sh status       exits with 0 when it is set up

set -uo pipefail

CONFIG="${XDG_CONFIG_HOME:-$HOME/.config}/afk/telegram"
API=${AFK_TELEGRAM_API:-https://api.telegram.org}
TOKEN="" CHAT=""

die() { printf '%s\n' "$*" >&2; exit 1; }

# The token is part of the URL, so give the URL on stdin: arguments are visible in ps
call() {
  local method=$1
  shift
  printf 'url = "%s/bot%s/%s"\n' "$API" "$TOKEN" "$method" | curl -sS --max-time 40 --config - "$@"
}

field() { node -e '
  let r; try { r = JSON.parse(require("fs").readFileSync(0, "utf8")) } catch { process.exit(1) }
  if (!r.ok) { console.error("Telegram: " + r.description); process.exit(1) }
  const [what, code] = process.argv.slice(1);
  if (what === "username") console.log(r.result.username);
  if (what === "chat") { const u = r.result.find((u) => u.message?.text === "/start " + code); if (u) console.log(u.message.chat.id) }
' "$@"; }

load() {
  [ -r "$CONFIG" ] || return 1
  { read -r TOKEN; read -r CHAT; } < "$CONFIG"
  [ -n "$TOKEN" ] && [ -n "$CHAT" ]
}

send() { call sendMessage --form-string "chat_id=$CHAT" --form-string "text=${1:0:1000}" | field sent; }

setup() {
  local bot code try
  command -v curl > /dev/null 2>&1 || die "curl topilmadi"
  echo "Telegram'da @BotFather ga /newbot yozib, bot oching va tokenini shu yerga qo'ying (yozganingiz ko'rinmaydi)."
  read -rsp "Token: " TOKEN || die "token o'qilmadi"
  echo
  [[ $TOKEN =~ ^[0-9]+:[A-Za-z0-9_-]+$ ]] || die "Bu bot tokeniga o'xshamaydi"
  bot=$(call getMe | field username) || die "Token ishlamadi"
  # The code proves that the chat belongs to the person at this terminal
  code=$(od -An -N8 -tx1 /dev/urandom | tr -d ' \n')
  echo "Endi shu havolani ochib, Start bosing: https://t.me/$bot?start=$code"
  for try in 1 2 3 4 5 6; do
    CHAT=$(call getUpdates --form-string "timeout=${AFK_TELEGRAM_WAIT:-25}" | field chat "$code") || die "Xabarlarni o'qib bo'lmadi"
    [ -z "$CHAT" ] || break
  done
  [ -n "$CHAT" ] || die "Start bosilmadi. Buyruqni qayta bering"
  send "AFK ulandi. Loop xabarlari shu yerga keladi." || die "Sinov xabari ketmadi"
  mkdir -p "$(dirname "$CONFIG")" && (umask 077 && printf '%s\n%s\n' "$TOKEN" "$CHAT" > "$CONFIG.new") && mv "$CONFIG.new" "$CONFIG" || die "Saqlab bo'lmadi: $CONFIG"
  echo "Tayyor: sinov xabari yuborildi. Sozlama: $CONFIG"
}

case "${1:-}" in
  setup) setup ;;
  status) load ;;
  send) load || exit 3; send "${2:?matn kerak}" ;;
  *) die "Foydalanish: telegram.sh setup | send <matn> | status" ;;
esac
