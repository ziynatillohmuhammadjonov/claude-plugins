---
name: setup-permissions
description: "Claude Code ruxsatlarini kompyuterda bir marta sozlaydi: faqat loyiha papkasida o'qish va yozish, sandbox, sudo taqiqi, .env uchun so'rash va ruxsat etilgan saytlar."
argument-hint: "[--strict]"
disable-model-invocation: true
---

# Ruxsatlarni sozlash

Sozla: $ARGUMENTS

Sozlama foydalanuvchining `~/.claude/settings.json` fayliga yoziladi va hamma loyihada ishlaydi.

## Nima o'zgaradi

| Nima | Qoida |
|---|---|
| Loyiha papkasi | O'qish va yozish ochiq |
| Boshqa papkalar | Yopiq. Kerak bo'lsa, foydalanuvchi `/add-dir <papka>` beradi |
| `~/.ssh`, `~/.config/gh` va uy papkasi | Bash buyruqlariga ko'rinmaydi. Faqat node, pnpm, git sozlamasi kabi vositalar ochiq |
| `.env`, `*.pem`, `*.key` | Claude fayl vositasi bilan ochishdan oldin so'raydi |
| `sudo`, `su` | Taqiqlangan |
| Internet | GitHub, npm, Packagist va Expo ochiq, boshqasi rejimga qarab so'raladi yoki tekshiriladi |
| Sandbox'dan tashqarida | `docker compose`, `gh`, `git push/pull/fetch/status`. Boshqa buyruq uchun so'raydi |
| Bypass rejimi | O'chiriladi |

`--strict`: ro'yxatdagilardan boshqa buyruq sandbox'dan umuman chiqa olmaydi.

## Ish tartibi

1. **Tizimni tekshir.** Linux va WSL2'da `bwrap` va `socat` kerak (`command -v bwrap socat`, `bwrap --ro-bind / / true`). Bo'lmasa, o'rnatish buyrug'ini foydalanuvchiga ber va to'xta: sozlama sandbox'siz Claude Code'ni ishga tushirmaydi. macOS'da qo'shimcha narsa kerak emas, Windows'da WSL2 kerak.
2. **Farqni ko'rsat:**
   ```bash
   node "${CLAUDE_SKILL_DIR}/scripts/permissions.js" [--strict]
   ```
   Natijani o'zgartirmay ko'rsat va foydalanuvchining ishiga nima ta'sir qilishini ayt. Bir nechta papkadagi loyihalar bilan birga ishlasa yoki boshqa sayt va vosita kerak bo'lsa, shuni so'ra.
3. **Tasdiq ol.** Aniq rozilik bo'lmaguncha `--apply` ni ishlatma.
4. **Yoz:** o'sha buyruq `--apply` bilan. Eski fayl nusxasi yonida qoladi, yo'lini ayt.
5. **Tekshirishni ayt.** Claude Code qayta ochilgach: `/sandbox` holatni ko'rsatadi, `cat ~/.bash_history` esa xato berishi kerak.

## Foydalanuvchiga ayt

- **To'liq himoya emas.** `docker compose` sandbox'dan tashqarida ishlaydi va Docker'ga ruxsat kompyuterga to'liq ruxsatga teng: `compose.yml` uy papkasini konteynerga ulay oladi. MCP serverlar va hook'lar ham sandbox'dan tashqarida.
- **`.env` ni Bash o'qiy oladi**, aks holda build va testlar ishlamaydi. Loyiha ichida production kaliti saqlamasin.
- **`/afk`** da so'raladigan ish rad etiladi. `--check` da berilgan buyruqlar sandbox'dan tashqarida ishlaydi, boshqa `docker run` yopiq. Ularning skriptlari papkasini afk va ralph har sessiyaga o'zi ochadi (`--add-dir`, faqat ishga tushirish uchun), umumiy sozlamaga qo'shish kerak emas. Loyiha papkasidan tashqaridagi fayl yoki boshqa sayt kerak bo'lsa, ketishdan oldin ruxsat ro'yxatiga qo'sh va `--try` bilan sina. Loop ishlab turganda bu sozlamani o'zgartirma: keyingi sessiya uni darhol oladi.
- **Loyihadan tashqaridagi skript** `permissions.allow` da bo'lsa ham o'tmaydi: papkasi ham ochiq bo'lishi kerak. Bir sessiya uchun `/add-dir <papka>` yoki `--add-dir`, doimiy kerak bo'lsa `permissions.additionalDirectories`. Bu papkaga yozishni ham ochadi, shuning uchun eng tor papkani ber.
- **pnpm** kompyuter yoqilgandan keyin birinchi marta sandbox ichida xato bersa, uni bir marta oddiy terminalda ishlatish kifoya.
- **Qaytarish:** zaxira nusxani `settings.json` ustiga ko'chirish.

Cheklovni chetlab o'tadigan yo'l taklif qilma. Biror narsa yopilib qolsa, faqat o'sha papka, sayt yoki buyruqni aniq qo'sh va avval so'ra.
