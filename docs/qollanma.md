# Foydalanish qo'llanmasi

Bu qo'llanma g'oyadan tayyor pull request'gacha bo'lgan yo'lni ko'rsatadi. Misol sifatida "email va parol bilan login" feature'i olingan.

## 1. O'rnatish

Har bir kompyuterda bir marta:

```bash
gh auth login
claude plugin marketplace add ziynatillohmuhammadjonov/claude-plugins
claude plugin install common@ziynatilloh-plugins
claude plugin install frontend@ziynatilloh-plugins   # faqat frontend loyihalar uchun
claude plugin install expo@ziynatilloh-plugins       # faqat Expo loyihalar uchun
claude plugin install laravel@ziynatilloh-plugins    # faqat Laravel loyihalar uchun
claude plugin install nestjs@ziynatilloh-plugins     # faqat NestJS loyihalar uchun
```

Status line kerak bo'lsa, Claude Code ichida `/common:setup-statusline` ni ishga tushiring.

**Xavfsizlik:** `/common:setup-permissions` Claude'ni loyiha papkasi bilan cheklaydi. Boshqa papka kerak bo'lsa, sessiyada `/add-dir <papka>` bering.

> Plugin orqali o'rnatilganda buyruqning to'liq nomi plugin nomi bilan yoziladi: `/common:prd`, `/frontend:page`. Quyida qisqalik uchun `/prd` deb yozilgan.

Har bir loyihada bir marta `/common:setup-hooks` ni ishga tushiring:

- **React, Next.js, NestJS:** Husky va lint-staged. Commit'dan oldin linter, push'dan oldin type check va testlar.
- **PHP, Laravel:** `.githooks/`. Commit'dan oldin Pint, push'dan oldin PHPStan (bo'lsa) va testlar. PHP Docker konteynerida bo'lsa ham ishlaydi, konteyner yoqilgan bo'lishi kerak.

Keyin o'zgargan fayllarni commit qiling.

## 2. Umumiy tartib

```
/prd → /plan-phase → /research → /issues → hujjatlarni merge qilish → /implement (har faza uchun)
```

| Bosqich | Savol | Natija |
|---|---|---|
| `/prd` | Nima va nima uchun? | `docs/prd-<nom>.md` |
| `/plan-phase` | Qanday bosqichlarda? | `docs/plan-phase-<nom>.md` |
| `/research` | Qaysi texnik yechim bilan? | `docs/research-<nom>.md` |
| `/issues` | GitHub'da kuzatish | Milestone va issue'lar |
| `/implement` yoki `/afk` | Bajarish | Branch, commit'lar va PR |

Har bosqichdan keyin natijani o'qib chiqing. Xatoni hujjatda tuzatish kodda tuzatishdan ancha oson.

## 3. Qadamma-qadam misol

### 3.1. Talablarni yozish

```
/prd email va parol bilan login, 5 ta xato urinishdan keyin 15 daqiqa bloklash
```

Tavsif qancha aniq bo'lsa, savol shuncha kam bo'ladi. Natijada "Skoup ichida emas" va "Tayyor bo'lish mezonlari" bo'limlarini albatta tekshiring.

### 3.2. Fazalarga bo'lish

```
/plan-phase docs/prd-user-login.md
```

Rejada shularni tekshiring:

- Har faza o'zi ishlaydigan natija beradi va 5 tadan ortiq topshirig'i yo'q.
- `Bog'liqlik` maydoni `yo'q`: fazani boshqalarisiz ham bajarib, merge qilish mumkin.
- Birinchi topshiriq `Tracer bullet:`, ya'ni UI'dan bazagacha ishlaydigan eng ingichka yo'l. Qolganlari uni kengaytiradi.

### 3.3. Texnik yechimni tanlash

```
/research docs/plan-phase-user-login.md
```

"Rejaga taklif qilinadigan o'zgarishlar" bo'limi bo'lsa, ma'qullarini issue yaratishdan **oldin** rejaga kiriting. Yechimi aniq, kichik feature'larda bu bosqichni o'tkazib yuborish mumkin.

Birinchi marta ishlatilganda loyihaning `CLAUDE.md` fayliga bitta qoida qo'shiladi.

### 3.4. Issue'larni yaratish

```
/issues docs/plan-phase-user-login.md
```

Avval ro'yxat ko'rsatiladi, siz tasdiqlagandan keyingina GitHub'ga yoziladi. Loyihada birinchi marta `.github/workflows/close-milestone.yml` ham qo'shiladi: u milestone'dagi oxirgi issue yopilganda milestone'ni yopadi.

> Shundan keyin rejadagi faza va topshiriq nomlarini o'zgartirmang: `/implement` milestone va issue'larni nomi bo'yicha topadi.

### 3.5. Hujjatlarni merge qilish

`/implement` rejani asosiy branch'dan (`main`) o'qiydi. Shuning uchun `docs/`, `CLAUDE.md` va `.github/workflows/` o'zgarishlarini PR qilib, merge qiling:

```
/git-pr login uchun PRD, reja va research hujjatlari
```

### 3.6. Fazani bajarish

```
/implement docs/plan-phase-user-login.md
```

Skill birinchi tugallanmagan fazani oladi, `feat/user-login-faza-1` branch'ini ochadi, issue'larni birma-bir bajaradi va PR ochadi. Aniq fazani tanlash uchun raqamini qo'shing: `/implement docs/plan-phase-user-login.md 2`.

### 3.7. Tekshirish va davom etish

1. PR'ni ko'rib chiqing va merge qiling. Issue'larni GitHub o'zi yopadi.
2. `/clear` bilan yangi sessiya boshlang.
3. Keyingi faza uchun `/implement` ni o'sha buyruq bilan qayta ishga tushiring.

### 3.8. AFK rejim: barcha fazalar birdaniga

Kompyuterni qoldirib ketmoqchi bo'lsangiz, 3.5-qadamdan keyin `/implement` o'rniga:

```
/afk docs/plan-phase-user-login.md --timeout 90m
```

Skill hammasi tayyorligini tekshiradi, buyruqni `.claude/afk/<nom>.sh` ga yozadi va uni `main` dagi kodda sinab ko'radi. Xato chiqsa, shu yerning o'zida tuzatishni taklif qiladi. Sinov o'tgach, terminalda `bash .claude/afk/<nom>.sh` bilan ishga tushirasiz. Loop'ni o'zi boshlamaydi. Loop har faza uchun:

1. Har issue'ni yangi Claude sessiyasida bajaradi (avval test, keyin kod). Sessiya faqat o'zgargan qismning testlarini ishlatadi va commit'dan oldin o'z ishini yengil review qilib, xatolarini tuzatadi. Keyin skript testlarni o'zi tekshiradi.
2. Issue'lar tugagach PR ochadi, to'liq e2e'ni (`--pr-check`), CI'ni va alohida sessiyadagi review'ni tekshiradi. Biror qadam o'tmasa, 4 martagacha tuzattiradi, keyin bu fazani chetga qo'yadi va unga bog'liq bo'lmagan fazalarga o'tadi.
3. PR'ni `afk/user-login` branch'iga merge qiladi va keyingi fazaga o'tadi.

Hamma faza tugagach, `main` ga bitta yakuniy PR ochiladi. Uni o'zingiz ko'rib, merge qilasiz, issue va milestone'lar shunda yopiladi.

| Parametr | Vazifasi |
|---|---|
| `--timeout 90m` | Bitta sessiya (bitta issue) chegarasi (`2m`, `90m`, `3h`). Standart: `2h` |
| `--fixes 4` | Bitta issue'dagi tuzatish urinishlari soni. Standart: `4`, yozish shart emas |
| `--check '<buyruq>'` | Tekshiruv buyrug'i. Berilmasa, `package.json` dan olinadi |
| `--pr-check '<buyruq>'` | Sekin tekshiruv, masalan to'liq e2e. Faza oxirida, PR review'idan oldin bir marta ishlaydi |
| `--setup '<buyruq>'` | Tekshiruvdan oldingi tayyorgarlik, masalan `.env` ni nusxalash |
| `--mcp <fayl>` | MCP sozlamasi. Standart: loyihadagi `.mcp.json` |
| `--model <model>` | Issue, uning review'i, PR ochish va tuzatish modeli. Standart: `sonnet` |
| `--review-model <model>` | PR review'i modeli. Standart: `opus` |
| `--no-baseline` | Tekshiruvlar loop boshlanishidan oldin o'tishi shart emas |
| `--telegram-setup` | Telegram xabarlarini bir marta sozlaydi |
| `--try` | `--setup` va `--check` larni, commit'dan PR'gacha yo'lni va rejani sinaydi, loop'ni boshlamaydi |
| `--accept-plan` | reja tekshiruvi topgan kamchiliklar bilan ham boshlaydi |
| `--no-sandbox` | Loop sessiyalari sandbox'siz ishlaydi. Faqat sandbox testlarga xalaqit bersa |
| `--dry-run` | Faqat tekshiradi, buyruqlarni bajarmaydi |

Bilib qo'ying:

- Loop yonma-yon `<repo>-afk-<nom>` papkasida (git worktree) ishlaydi. `.env` kabi git'ga kirmagan fayllar u yerda bo'lmaydi: `--setup 'cp "$AFK_SOURCE/.env" . && npm ci'`.
- Loop'ni kuzatib turish shart emas: faza tugasa, yiqilsa yoki loop to'xtasa, o'zi xabar beradi. Telegram'da olish: [AFK qo'llanmasi](afk.md#xabarlarni-telegramda-olish).
- To'xtatish uchun `Ctrl+C`. O'sha buyruq qayta berilsa, to'xtagan joyidan davom etadi.
- Pro/Max obunada limit tugasa, yangilanishini kutadi. Haftalik limitda bu bir necha kun bo'lishi mumkin.
- MCP: loyihadagi `.mcp.json` serverlari (masalan, Playwright) AFK'da ham ishlaydi. Baza MCP'sini production'ga ulamang.
- Log: `.claude/afk/<nom>/afk.log`. Har sessiyaning token sarfi: `.claude/afk/<nom>/usage.tsv`.
- Terminal buyruqlari, Laravel va monorepo misollari, tuzoqlar: [AFK qo'llanmasi](afk.md).
- Hamma faza tugagach, loop vaqtinchalik papkani o'chirish buyrug'ini chiqaradi, uni o'zingiz bajarasiz: `git worktree remove ../<repo>-afk-<nom>`.
- Birinchi marta kichik reja bilan, kompyuter yonida turib sinang.
- Zaxira variant: Stop hook'li klassik loop, [`/ralph`](ralph.md).

## 4. Boshqa skill'lar

| Buyruq | Qachon ishlatiladi |
|---|---|
| `/feature <tavsif>` | Fazalarga bo'lish shart bo'lmagan bitta feature'ga texnik reja kerak bo'lganda |
| `/fixes [papka yoki modul]` | Koddagi xatolarni topib, `docs/fix-<nom>.md` ga yozish uchun. Kodni tuzatmaydi |
| `/git-commit <tavsif>` | O'zgarishlarni Conventional Commits formatida commit qilish uchun |
| `/git-pr <tavsif>` | `/implement` dan tashqari ishlarga PR ochish uchun |
| `/fsd [vazifa]` | Soddalashtirilgan FSD bo'yicha kod yozish yoki mavjud slice'ni soddalashtirish uchun, masalan `/fsd views/devices ni soddalashtir`. Frontend kod yozilganda o'zi ham ishga tushadi |
| `/laravel-architecture [vazifa]` | Laravel kodini qatlamlarga bo'lib yozish uchun, masalan `/laravel-architecture mijozlar CRUD`. Laravel kodi yozilganda o'zi ham ishga tushadi |
| `/nestjs-architecture [vazifa]` | NestJS kodini best practice bo'yicha yozish uchun. NestJS kodi yozilganda o'zi ham ishga tushadi |
| `/page [vazifa]` | Sahifani accessibility, performance va SEO qoidalari bilan yozish uchun. Sahifa yozilganda o'zi ham ishga tushadi |
| `/expo-architecture [vazifa]` | Expo ilovasiga kod yozish uchun. Expo kodi yozilganda o'zi ham ishga tushadi |
| `/ui-ux-fix [hisobot yoki ekran]` | UI/UX muammolarini tuzatish uchun, masalan `/ui-ux-fix docs/review-cart.md` yoki `/ui-ux-fix savat ekranida tugmalar kichik` |
| `/laravel-review`, `/nestjs-review`, `/frontend-review`, `/expo-review` `[papka]` | Kodni tekshirib, `docs/review-<nom>.md` ga yozish uchun. Kodni o'zgartirmaydi. Tuzatish: hisobotni yozish skill'iga bering, masalan `/laravel-architecture docs/review-sales.md`. `--init` ildizga `/code-review` uchun `REVIEW.md` qo'yadi |
| `/check-agents [papka]` | PR'dan oldin security, change va database reviewer agentlarini parallel ishga tushirish uchun. Bittasi: `/check-agents security` |
| `/setup-server`, `/new-mcp <nom> <vazifa>` | `server` plugin'i: serverni o'qiydigan MCP'ni sozlash va shablondan yangi MCP yaratish uchun |
| `/slim-claude [papka]` | CLAUDE.md va `.claude/` ni ixchamlab, token sarfini kamaytirish uchun. Avval jadval bilan taklif beradi, faqat tasdiqlangan bandlarni bajaradi. `/afk` dan oldin ayniqsa foydali: har sessiya bu fayllarni qaytadan yuklaydi. `--report`: faqat tahlil |
| `/build`, `/test [pattern]` | Build yoki testlarni ishga tushirish uchun, JS va PHP loyihalarda |

Agentlar terminaldan yoki sessiya ichida ishlatiladi:

```bash
claude --agent common:security-reviewer "joriy branch'ni tekshir"      # butun sessiya shu agent
claude -p --agent common:database-reviewer "database/migrations ni tekshir"   # javob berib tugaydi
claude --agent server:server-doctor "API 500 qaytaryapti, sababini top"
```

Sessiya ichida: `@agent-common:change-reviewer` yoki oddiy so'z bilan "security-reviewer bilan tekshir". O'z agentingiz uchun `plugins/common/agents/` dagi faylni namuna qiling. Reviewer agentlarida `Edit` va `Write` yo'q, lekin `Bash` bor: yozmaslik u yerda ko'rsatma, to'liq to'siq emas.

Avtomatik ishlaydiganlar:

- **PR oldidan linter:** loyihada linter (ESLint, Biome, Pint, PHPStan) bo'lsa, `gh pr create` dan oldin ishga tushadi. Xato chiqsa, PR ochilmaydi.
- **Xavfli buyruq himoyasi:** `migrate:fresh`, `db:wipe`, `prisma migrate reset`, `docker compose down -v`, `git push --force`, `git reset --hard` kabi buyruqlardan oldin sizdan ruxsat so'raydi. `/afk` va `/ralph` da butunlay rad etadi. Skript ichidagi buyruqni (`npm run db:reset`) ko'rmaydi.
- **Bildirishnoma:** Claude sizdan javob kutsa, desktop'da ovozli xabar chiqadi. Linux'da ruxsat so'rovi yopilmaguncha ekranda turadi. Ovozni `CLAUDE_NOTIFY_SOUND` o'zgartiradi: ovoz fayli yo'li yoki `off`. tmux'da (`set -g focus-events on` bilan) siz aynan shu Claude oynasiga qarab turgan bo'lsangiz, xabar kelmaydi.

## 5. Qaysi yo'lni tanlash

- **Katta feature, bir nechta PR:** to'liq tartib.
- **O'rtacha feature, bitta PR:** `/feature`, keyin Claude'dan rejani bajarishni so'rang, oxirida `/git-pr`.
- **Kichik tuzatish:** Claude'ga to'g'ridan-to'g'ri ayting, keyin `/git-commit` va `/git-pr`.

## 6. Muammolar va yechimlar

| Muammo | Yechim |
|---|---|
| `/implement`: commit qilinmagan o'zgarish bor | Ularni commit yoki stash qiling, keyin qayta ishga tushiring |
| `/implement`: reja `main` da topilmadi | 3.5-qadamni bajaring |
| `/implement`: milestone yoki issue topilmadi | `/issues` ni ishga tushiring. Rejada nomlar o'zgargan bo'lsa, GitHub'dagi nomlar bilan moslang |
| `/implement` yarmida to'xtadi | Sababini hal qilib, o'sha buyruqni qayta yozing. Mavjud branch'dan davom etadi |
| `/implement`: test buyrug'i yo'q | Avval test sozlang: topshiriq faqat testlar yashil bo'lganda tugagan hisoblanadi |
| AFK loop to'xtadi yoki hamma faza tugamadi | `.claude/afk/<nom>/afk.log` oxiridagi `TO'XTADI` yoki `✗` sababini hal qilib, o'sha buyruqni qayta bering |
| PR linter tufayli ochilmadi | Linter xatolarini tuzating, keyin PR'ni qayta oching |
| `gh` ruxsat xatosi berdi | `gh auth status` bilan tekshiring, kerak bo'lsa `gh auth login` |
| Status line ranglari noto'g'ri | tmux'da `~/.tmux.conf` ga `set -as terminal-features ",*:RGB"` qo'shib, tmux'ni qayta ishga tushiring |

## 7. Plugin'ni yangilash

```bash
claude plugin marketplace update ziynatilloh-plugins
claude plugin update common@ziynatilloh-plugins
```

Keyin Claude Code'ni qayta oching. Status line skripti o'zgargan bo'lsa, `/common:setup-statusline` ni ham qayta ishga tushiring.

Plugin'ni o'zgartirsangiz, `plugin.json` va `marketplace.json` dagi `version` ni oshiring, aks holda boshqa kompyuterlarda yangilanish ko'rinmasligi mumkin.
