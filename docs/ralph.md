# Ralph loop: zaxira variant

Kursdagi Stop hook usulining tuzatilgan ko'rinishi. Asosiy variant: [`/afk`](qollanma.md). Ralph'ni `/afk` ishlamay qolganda yoki soddaroq loop kerak bo'lganda ishlating.

| | `/afk` | `/ralph` |
|---|---|---|
| Ish joyi | Alohida worktree | Loyiha papkasining o'zi |
| PR'lar | `afk/<nom>` ga o'zi merge qiladi | Har faza uchun `main` ga ochadi, merge qilmaydi |
| Faza yiqilsa | Mustaqil fazalar davom etadi | Loop to'xtaydi |
| Bog'liq fazalar | Hisobga oladi | Hisobga olmaydi: har faza `main` dan boshlanadi |
| Obuna limiti | Kutadi | To'xtaydi, buyruqni qayta berasiz |
| Har issue'da review | `code-review low --fix`, commit'dan oldin | Xuddi shunday |
| PR review'i (Opus) | Yiqilsa, tuzattiradi va qayta review qiladi | Xuddi shunday, natijani PR'ga izoh qilib ham yozadi |
| Issue va milestone | Yakuniy PR `main` ga merge bo'lganda yopiladi | Issue bajarilganda, milestone review o'tganda yopiladi |

## Ishlatish

1. `/prd` → `/plan-phase` → `/issues` bilan milestone va issue'larni tayyorlang.
2. Loyihada `/common:ralph docs/plan-phase-<nom>.md` ni bering. U `.claude/ralph.config.json` va `.claude/ralph.md` ni yozib, tekshiradi.
3. Bergan buyrug'ini alohida terminalda ishga tushiring:
   ```bash
   node <plugin>/skills/ralph/scripts/ralph.js
   ```

To'xtatish: `Ctrl+C`. Qayta bersangiz, qolgan issue'lardan davom etadi, chunki holat GitHub'dan olinadi. Commit qilinmagan o'zgarish qolgan bo'lsa, avval commit yoki stash qiling. Loop ishlayotganda shu papkada boshqa ish qilmang.

## Sozlamalar: `.claude/ralph.config.json`

| Maydon | Vazifasi | Standart |
|---|---|---|
| `phases` | Har faza uchun `milestone` (GitHub'dagi aniq nom) va `branch` | majburiy |
| `prompt` | Issue sessiyasi matni. `{issue}`, `{milestone}`, `{branch}` almashtiriladi | majburiy |
| `check` | Tekshiruv buyrug'i. Yiqilsa, yopilgan issue qayta ochiladi. Laravel kabi `package.json` siz loyihada o'zingiz yozasiz | avtomatik: paket menejeri (pnpm, yarn, bun, npm) lock fayldan, lint, typecheck, test, build `package.json` dan |
| `base` | PR ochiladigan branch | `main` |
| `maxIterations` | Bitta ishga tushirishdagi qadamlar: issue, PR, review, tuzatish | 30 |
| `maxAttempts` | Bitta issue yoki PR'ga urinishlar, review'dan keyingi tuzatishlar | 2 |
| `timeoutMinutes` | Bitta sessiya vaqti | 120 |
| `maxTurns` | Bitta sessiyadagi Claude qadamlari | 500 |
| `model` | Issue, uning review'i, PR ochish va tuzatish modeli | `sonnet` |
| `reviewModel` | PR ochilgandan keyingi yakuniy review modeli | `opus` (eng yangi Opus) |

Ish qoidalari (TDD, commit, issue'ni yopish) `.claude/ralph.md` da.

## Qanday ishlaydi

`ralph.js` issue uchun yangi `claude -p` ochadi → sessiya tugaganda Stop hook (`stop.js`) testni tekshirib, keyingi qadamni `.claude/ralph.state.json` ga yozadi → `ralph.js` o'sha qadamni bajaradi. Milestone'da issue qolmasa, PR ochiladi.

Keyin `reviewModel` PR'ni review qiladi. Xato topsa: tuzatish sessiyasi → testlar → qayta review. O'tsa, PR'ga belgi qo'yiladi, milestone yopiladi va keyingi fazaga o'tiladi. 2 tuzatishdan keyin ham o'tmasa, loop to'xtaydi, muammolar PR izohida qoladi. Buyruq qayta berilsa, review'dan davom etadi. Review'dan keyin PR'ga commit qo'shsangiz, keyingi ishga tushirishda qayta review bo'ladi.

## Cheksiz sikl qanday yopildi

Kurs variantida keyingi sessiyani Stop hook'ning o'zi ochardi. PR sessiyasi tugaganda ham hook ishlab, "issue qolmagan, PR och" deb yana PR sessiyasini boshlardi va bu tugamasdi. Endi:

- Hook sessiya ochmaydi, faqat keyingi qadamni yozadi. Yozmasa, loop to'xtaydi.
- Hook faqat Ralph ochgan issue sessiyalariga ulanadi. PR, review va oddiy sessiyalaringizda u yo'q.
- Yopilmagan issue yoki ochilmagan PR `maxAttempts` dan keyin loop'ni to'xtatadi.
- `maxIterations` umumiy chegara.
