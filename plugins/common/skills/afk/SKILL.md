---
name: afk
description: "Rejaning barcha fazalarini odamsiz (AFK, Ralph loop) bajarishga tayyorlaydi: reja, milestone, test buyruqlari va GitHub'ni tekshirib, terminalda ishga tushiriladigan buyruqni beradi. Loop'ni o'zi boshlamaydi."
argument-hint: "<reja fayli> [--timeout 90m]"
disable-model-invocation: true
---

# AFK

AFK loop'ga tayyorla: $ARGUMENTS

Loop'ni foydalanuvchi o'z terminalida ishga tushiradi. Skriptni faqat `--dry-run` yoki `--try` bilan ishlat: ularsiz u odam ko'rmagan PR'larni `afk/<nom>` ga merge qiladi, bu foydalanuvchining qarori.

## Ish tartibi

1. **Tekshir.** Foydalanuvchi bergan argumentlar bilan:
   ```bash
   bash "${CLAUDE_SKILL_DIR}/scripts/afk.sh" <argumentlar> --dry-run
   ```
   Xato chiqsa, sababini va uni qanday tuzatishni ayt. Test buyrug'i topilmasa, loyihadan top va `--check` bilan qayta sina.
2. **Rejani o'qi.** Odamsiz bajarib bo'lmaydigan joylarni top: noaniq talab, hal qilinmagan savol, maxfiy kalit, tashqi xizmatda qo'lda qilinadigan ish. Topilsa, ketishdan oldin hal qilish kerakligini ayt.
   Loyihada e2e (Playwright, Cypress) yoki boshqa sekin to'plam bo'lsa, uni `--check` ga emas, `--pr-check` ga ber: u har issue'da emas, faza oxirida, PR review'idan oldin bir marta ishlaydi. Testlar ketma-ket ishlasa (`workers: 1`, `php artisan test` `--parallel` siz), parallel qilishni taklif qil.
3. **Muhitni tekshir.** Loop alohida worktree'da ishlaydi, git'ga kirmagan fayllar (`.env` kabi) u yerda bo'lmaydi. Testlarga kerak bo'lsa, `--setup` ni taklif qil, masalan `--setup 'cp "$AFK_SOURCE/.env" . && npm ci'`. `.env` ichini o'qima. `docker compose exec` ham mos emas: konteyner asosiy papkani ko'radi, worktree'ni emas, natija noto'g'ri bo'ladi. O'rniga worktree'ni ulaydigan buyruq ber: `--check 'docker run --rm -v "$PWD":/var/www -w /var/www <image> php artisan test'`, `vendor` ni ham `--setup` da o'rnat.
4. **MCP'ni tekshir.** AFK sessiyalarida faqat loyihadagi `.mcp.json` (yoki `--mcp <fayl>`) serverlari ishlaydi, dry-run ularni ko'rsatadi. Rejadagi ishga boshqasi kerak bo'lsa, ayt. Baza MCP'si dev bazaga, iloji bo'lsa faqat o'qish huquqi bilan ulangan bo'lsin: production bazaga ulangan bo'lsa, AFK'ni boshlashdan oldin olib tashlashni ayt. Sozlamadagi maxfiy qiymatlarni ko'rsatma.
5. **Buyruqni faylga yoz.** Uzun buyruqni chatda berma: terminaldan nusxalaganda ichiga satr uzilishlari tushib, buziladi. Uni loyiha ildizidagi `.claude/afk/<nom>.sh` ga yoz (`<nom>` — reja faylining nomi, `plan-phase-` siz). Har parametr alohida qatorda, `--setup` va `--check` qiymatlarining ichida satr uzilishi bo'lmasin, maxfiy qiymat yozma:
   ```bash
   #!/usr/bin/env bash
   exec bash "<afk.sh ning to'liq yo'li>" <reja fayli> \
     --setup '<buyruq>' \
     --check '<buyruq>' \
     --pr-check '<e2e buyrug'i, bo'lsa>' \
     "$@"
   ```
   `bash .claude/afk/<nom>.sh --dry-run` bilan tekshir.
6. **Buyruqlarni sinab ko'r.** `bash .claude/afk/<nom>.sh --try` ni fonda ishga tushir (`run_in_background`), testlar 10 daqiqadan uzoq davom etishi mumkin. U `--setup` va hamma `--check` ni alohida papkada, asosiy branch'dagi kodda bajaradi. Keyin repetitsiya qiladi: haqiqiy sessiya `feat/<nom>-sinov` branch'ida commit, push va draft PR qiladi, skript ularni yopib, o'chiradi (repo'da yopilgan PR qoladi, buni foydalanuvchiga oldindan ayt). Oxirida rejada loop'ni to'xtatadigan joylarni qidiradi. Oldin `--check` lar dev yoki production bazaga ulanmaganini tekshir: testlar bazani tozalashi mumkin. Aniq bo'lmasa, avval so'ra.

   O'tmasa, har bir xatoning sababini top:
   - **Buyruqda bo'lsa** (yo'l, parametr, yetishmagan `.env` yoki paket): faylni tuzat va qayta sina.
   - **Loyiha kodida yoki testida bo'lsa:** sababini va tuzatish yo'lini tushuntir, tuzatishni taklif qil. Rozi bo'lsa, alohida branch'da tuzatib, PR och. Loop kodni GitHub'dan oladi, shuning uchun PR merge bo'lgach, qayta sina. Test o'tishi uchun testni o'chirma yoki yumshatma, `--check` ni olib tashlama.
   - **Reja aynan shu xatoni tuzatish haqida bo'lsa:** `--no-baseline` ni taklif qil.
   - **Claude tekshiruvni ishga tushira olmasa:** log'dan rad etish sababini top. Ruxsat rad etilgan bo'lsa, sozlamadagi `deny`, `ask` yoki `autoMode.classifyAllShell` ni foydalanuvchiga ko'rsat, o'zing o'zgartirma. `--no-sandbox` bunda yordam bermaydi.
   - **Reja tekshiruvi kamchilik topsa:** har birini rejadan va koddan tekshirib, foydalanuvchiga yechimi bilan ko'rsat. `--accept-plan` ni faqat u shu holicha boshlashga rozi bo'lsa qo'sh.
   - **Sandbox xalaqit bersa:** `--no-sandbox` ni taklif qil va himoya kamayishini ayt. Foydalanuvchi rozi bo'lmasa, qo'shma.

   Uch marta tuzatib ham o'tmasa, to'xta va nima qolganini ayt.
7. **Ishga tushirish buyrug'ini ber.** Faqat sinov o'tgach. O'tmagan yoki o'tkazilmagan bo'lsa, buni ochiq ayt. Foydalanuvchiga faqat qisqa buyruqni ber: loyiha ildizida, alohida terminalda `bash .claude/afk/<nom>.sh`. Dry-run Telegram sozlanmaganini aytsa, xohlasa bir marta `bash .claude/afk/<nom>.sh --telegram-setup` berishini ayt. Bot tokenini chatda so'rama va `~/.config/afk/telegram` ni o'qima.

Dry-run `close-milestone.yml` yo'qligini aytsa, `${CLAUDE_SKILL_DIR}/../issues/templates/close-milestone.yml` ni `.github/workflows/` ga qo'shib, `main` ga merge qilishni taklif qil. Bu shart emas.

## Foydalanuvchiga eslat

- Har issue yangi Claude sessiyasida bajariladi, `--timeout` bitta issue uchun. Har issue'dan keyin `--check` lar ishlaydi, faza oxirida `--pr-check` lar (to'liq e2e) va review ham.
- Faza PR'lari `afk/<nom>` ga merge bo'ladi. `main` ga yakuniy PR ochiladi, uni foydalanuvchi o'zi merge qiladi. Shunda issue'lar yopiladi, `close-milestone.yml` workflow bo'lsa, milestone'lar ham.
- Tekshiruvlar birinchi sessiyadan oldin `main` dagi kodda sinaladi, o'tmasa loop boshlanmaydi. Reja yiqilgan testlarni tuzatish haqida bo'lsa, `--no-baseline` qo'sh.
- Kuzatib turish shart emas: faza tugasa, yiqilsa yoki loop to'xtasa, xabar keladi.
- Faza yiqilsa, unga bog'liq bo'lmagan fazalar davom etadi. Sabab umumiy bo'lsa (tekshiruv `afk/<nom>` ning o'zida ham o'tmasa yoki Claude'ga uni, `git commit` yoki `git push` ni ishga tushirishga ruxsat berilmasa), loop to'xtaydi. `**Bog'liqlik:**` maydoni yo'q eski rejada har faza oldingilariga bog'liq deb olinadi.
- Hamma faza tugamaguncha yakuniy PR ochilmaydi. Buyruq qayta berilsa, faqat qolganlari bajariladi.
- To'xtatish: `Ctrl+C`. O'sha buyruq qayta berilsa, to'xtagan joyidan davom etadi.
- Loop `<loyiha>-afk-<nom>` papkasini o'zi o'chirmaydi. Hamma faza tugagach, o'chirish buyrug'ini chiqaradi, uni foydalanuvchi o'zi bajaradi.
- Obuna limiti tugasa, loop yangilanishini kutadi.
- Log: `.claude/afk/<nom>/afk.log`. Token sarfi: `.claude/afk/<nom>/usage.tsv`.
