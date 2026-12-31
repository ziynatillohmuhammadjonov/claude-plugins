---
name: ralph
description: "Zaxira loop: Stop hook'li klassik Ralph. Loyihaga .claude/ralph.config.json va .claude/ralph.md ni yozib, terminal buyrug'ini beradi. Asosiy variant: /afk. Loop'ni o'zi boshlamaydi."
argument-hint: "<reja fayli yoki milestone'lar>"
disable-model-invocation: true
---

# Ralph

Ralph loop'ga tayyorla: $ARGUMENTS

Loop'ni foydalanuvchi o'z terminalida ishga tushiradi. Skriptni `--dry-run` siz ishlatma.

1. **Milestone'larni top.** Rejadagi fazalarni `gh api 'repos/{owner}/{repo}/milestones?state=all'` bilan solishtir, nomini GitHub'dagidek ol. Milestone yo'q bo'lsa, avval `/common:issues` kerakligini ayt.
2. **Fayllarni yoz.** `${CLAUDE_SKILL_DIR}/templates/` dagi `ralph.config.json` va `ralph.md` ni loyihaning `.claude/` papkasiga ko'chir. Bori bo'lsa, ustidan yozma, farqini ko'rsatib so'ra.
3. **Config'ni to'ldir.** `phases` (har fazaga alohida branch), `base`. `check` ni yozma: skript paket menejerini (pnpm, yarn, bun, npm) lock fayldan, lint, typecheck, test va build buyruqlarini `package.json` dan o'zi oladi. Faqat topilmasa yoki `package.json` bo'lmasa (masalan, Laravel) yoz. `maxIterations` kamida ochiq issue'lar soni + har fazaga 6 bo'lsin (PR, review, tuzatishlar).
4. **Tekshir.** `node "${CLAUDE_SKILL_DIR}/scripts/ralph.js" --dry-run`. Xato chiqsa, sababini va tuzatishni ayt.
5. **Buyruqni ber.** To'liq yo'l bilan, `--dry-run` siz.

Eslat: Opus review xato topsa, loop tuzatib, qayta review qildiradi, o'tgach milestone'ni yopadi. PR'ni foydalanuvchi merge qiladi. Loop shu papkaning o'zida ishlaydi, u tugaguncha bu yerda boshqa ish qilinmasin. Fazalar bir-biriga bog'liq bo'lsa, `/afk` mos: Ralph har fazani `base` dan boshlaydi.
