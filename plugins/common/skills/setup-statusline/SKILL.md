---
name: setup-statusline
description: "Tayyor status line'ni (Gruvbox ranglarida user@host, papka, git branch, model, kontekst foizi) shu kompyuterga o'rnatadi. Foydalanuvchi plugindagi status line'ni o'rnatish yoki yangilashni so'raganda ishlat."
disable-model-invocation: true
---

# Status line o'rnatish

Skript: `${CLAUDE_SKILL_DIR}/scripts/statusline-command.sh`

## Ish tartibi

1. **Mavjudini tekshir.** `~/.claude/statusline-command.sh` va `~/.claude/settings.json` dagi `statusLine` ni ko'r. Skript plugindagidan farq qilsa yoki `statusLine` boshqa buyruqqa qaragan bo'lsa, farqini ko'rsat va almashtirishdan oldin so'ra.
2. **Skriptni nusxala.** Plugin papkasiga to'g'ridan-to'g'ri ishora qilma, plugin yangilansa yo'l o'zgarishi mumkin:
   ```bash
   mkdir -p ~/.claude
   cp "${CLAUDE_SKILL_DIR}/scripts/statusline-command.sh" ~/.claude/statusline-command.sh
   ```
3. **Sozlamani yoz.** `~/.claude/settings.json` ga faqat `statusLine` ni qo'sh yoki almashtir, boshqa sozlamalarga tegma. Fayl bo'lmasa, yarat:
   ```json
   {
     "statusLine": {
       "type": "command",
       "command": "bash ~/.claude/statusline-command.sh"
     }
   }
   ```
4. **Sina.** Papka, model va `ctx 23%` chiqishi kerak:
   ```bash
   echo '{"workspace":{"current_dir":"'"$PWD"'"},"model":{"display_name":"Test"},"context_window":{"used_percentage":23}}' | bash ~/.claude/statusline-command.sh
   ```
5. **Xulosa ber.** Nima o'rnatilganini ayt. Terminal 24-bit rangni qo'llashi kerak; tmux'da ranglar noto'g'ri chiqsa, `~/.tmux.conf` ga `set -as terminal-features ",*:RGB"` qo'shishni taklif qil.
