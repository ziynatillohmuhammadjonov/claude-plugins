# Claude Code Plugins

A collection of [Claude Code](https://docs.anthropic.com/en/docs/claude-code) plugins that automate common development workflows: conventional commits, structured PRs, pre-PR linting, and desktop notifications.

## What's Inside

```
plugins/
  common/                        # Umumiy — har qanday loyihada ishlaydi
    hooks/hooks.json
    bin/lint-before-pr.sh
    bin/notify-question.sh
    agents/                      # security-, change- va database-reviewer
    skills/
      git-commit/SKILL.md        # /git-commit — Conventional Commits
      git-pr/SKILL.md            # /git-pr — Structured PR creation
      prd/SKILL.md               # /prd — Feature talablari (PRD)
      feature/SKILL.md           # /feature — Feature texnik rejasi
      plan-phase/SKILL.md        # /plan-phase — PRD'ni fazalarga bo'lish
      research/SKILL.md          # /research — Reja bo'yicha texnik yechim tanlash
      issues/SKILL.md            # /issues — Rejadan GitHub milestone va issue'lar
      implement/SKILL.md         # /implement — Bitta fazani bajarib, PR ochish
      afk/SKILL.md               # /afk — Barcha fazalarni odamsiz bajarish (Ralph loop)
      ralph/SKILL.md             # /ralph — Zaxira loop: Stop hook'li klassik Ralph
      fixes/SKILL.md             # /fixes — Xatolarni topib hujjatlashtirish
      build/SKILL.md             # /build — Build va xatolari
      test/SKILL.md              # /test — JS va PHP testlari
      ui-ux-fix/SKILL.md         # /ui-ux-fix — UI/UX muammolarini tuzatish
      check-agents/SKILL.md      # /check-agents — Reviewer agentlarini parallel ishga tushirish
      slim-claude/SKILL.md       # /slim-claude — CLAUDE.md va .claude'ni ixchamlash
      setup-hooks/SKILL.md       # /setup-hooks — Husky yoki PHP git hook'larini o'rnatish
      setup-permissions/SKILL.md # /setup-permissions — Claude'ni loyiha papkasi bilan cheklash
      setup-statusline/SKILL.md  # /setup-statusline — Status line o'rnatish

  frontend/                      # Frontend loyihalar uchun
    skills/
      fsd/SKILL.md               # /fsd — Soddalashtirilgan Feature-Sliced Design
      page/SKILL.md              # /page — Accessibility, performance va SEO bilan sahifa yozish
      frontend-review/SKILL.md   # /frontend-review — Tekshirib, hisobot yozish

  expo/                          # Expo (React Native) loyihalar uchun
    skills/
      expo-architecture/SKILL.md     # /expo-architecture — Expo qoidalari
      expo-review/SKILL.md           # /expo-review — Kod va UI/UX'ni tekshirib, hisobot yozish

  laravel/                       # Laravel loyihalar uchun
    skills/
      laravel-architecture/SKILL.md  # /laravel-architecture — Laravel qatlamlari
      laravel-review/SKILL.md        # /laravel-review — Tekshirib, hisobot yozish

  nestjs/                        # NestJS loyihalar uchun
    skills/
      nestjs-architecture/SKILL.md   # /nestjs-architecture — NestJS best practice'lari
      nestjs-review/SKILL.md         # /nestjs-review — Tekshirib, hisobot yozish

  server/                        # Backend serverni o'qiydigan MCP'lar
    .mcp.json
    servers/info.js                  # Holat, log va health
    servers/db.js                    # PostgreSQL, faqat o'qish
    lib/mcp.js                       # MCP protokoli, kutubxonasiz
    agents/server-doctor.md          # Nosozlik sababini topadigan agent
    skills/
      setup-server/SKILL.md          # /setup-server — .claude/server.json yozish
      new-mcp/SKILL.md               # /new-mcp — Shablondan yangi MCP yaratish
```

## Plugins

### common

Har qanday loyihada ishlaydigan umumiy toollar.

| Skill/Hook | Type | Description |
|------------|------|-------------|
| `/git-commit <description>` | Skill | Git commit following [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Auto-detects type and scope. |
| `/git-pr <description>` | Skill | GitHub PR with structured title and body (Summary, Changes, Test plan). |
| `/prd <feature>` | Skill | Feature talablarini `docs/prd-<nom>.md` ga yozadi. |
| `/feature <feature>` | Skill | Feature texnik rejasini `docs/feature-<nom>.md` ga yozadi. |
| `/plan-phase <PRD fayli>` | Skill | PRD'ni bajarish fazalariga bo'lib, `docs/plan-phase-<nom>.md` ga yozadi. |
| `/research <reja fayli>` | Skill | Reja bo'yicha texnik yechimlarni solishtirib, tanlovni `docs/research-<nom>.md` ga yozadi. Kod yozmaydi. |
| `/issues <reja fayli>` | Skill | Rejadagi fazalardan GitHub milestone, topshiriqlardan issue yaratadi. Avval tasdiq so'raydi. |
| `/implement <reja fayli> [faza]` | Skill | Bitta fazani bajaradi: branch ochadi, issue'larni birma-bir kodlab commit qiladi va PR ochadi. Merge qilmaydi. |
| `/afk <reja fayli> [parametrlar]` | Skill | Barcha fazalarni odamsiz bajaradigan loop'ga tayyorgarlikni tekshirib, terminal buyrug'ini beradi. Faza PR'lari `afk/<nom>` ga merge bo'ladi, `main` ga bitta yakuniy PR ochiladi. |
| `/ralph <reja fayli>` | Skill | `/afk` ning zaxirasi: Stop hook'li klassik Ralph loop. Loyihaga sozlama yozib, terminal buyrug'ini beradi. [Qo'llanma](docs/ralph.md). |
| `/fixes [qamrov]` | Skill | Xatolarni topib, har birini alohida `docs/fix-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |
| `/build` | Skill | Loyihani build qilib, xatolarini ko'rsatadi. Tuzatmaydi. |
| `/test [fayl yoki nom]` | Skill | Testlarni ishga tushiradi: Vitest, Jest, Playwright, Pest, PHPUnit, kerak bo'lsa Docker ichida. |
| `/ui-ux-fix [hisobot yoki ekran]` | Skill | Web va mobil UI/UX muammolarini loyiha dizayni doirasida tuzatadi. [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) o'rnatilgan bo'lsa, undan maslahat oladi. |
| `/check-agents [qamrov] [security\|change\|database]` | Skill | Reviewer agentlarini parallel ishga tushirib, topilmalarni tasdiqlaydi va bitta xulosa beradi. |
| `security-reviewer` | Agent | Ruxsat, tenant, injection, maxfiy kalit va paketlar. |
| `change-reviewer` | Agent | Mantiqiy xato, regressiya va yetishmagan test. |
| `database-reviewer` | Agent | Migration, indeks, so'rov va tranzaksiya. |
| `/slim-claude [papka] [--report]` | Skill | CLAUDE.md, rules, skill va agentlar qancha token olishini o'lchab, qaysi qatorni o'chirish, qisqartirish yoki `.claude/rules/` ga ko'chirishni taklif qiladi. Tasdiqdan keyin bajaradi. Monorepo va `~/.claude` da ham ishlaydi. |
| `/setup-hooks [js\|php]` | Skill | Git hook'larni o'rnatadi: JS/TS uchun Husky va lint-staged, PHP/Laravel uchun Pint. Har loyihada bir marta ishlatiladi. |
| `/setup-permissions [--strict]` | Skill | Claude Code'ni loyiha papkasi bilan cheklaydi: sandbox, boshqa papkalar va `sudo` yopiq, `.env` uchun so'raydi. Avval farqni ko'rsatadi, zaxira nusxa oladi. Har kompyuterda bir marta ishlatiladi. |
| `/setup-statusline` | Skill | Gruvbox ranglaridagi status line'ni (papka, git branch, model, kontekst foizi) `~/.claude/` ga o'rnatadi. Har kompyuterda bir marta ishlatiladi. |
| Lint before PR | Hook | Runs the project's linters before `gh pr create`: the `lint` script, ESLint or Biome, and Pint and PHPStan for PHP (on the host or in a running compose service). Blocks PR if one fails. |
| Command guard | Hook | Asks before `migrate:fresh`, `migrate:refresh`, `migrate:reset`, `db:wipe`, `prisma migrate reset`, `docker compose down -v`, `git push --force` and `git reset --hard`. `/afk` and `/ralph` sessions get a refusal instead. It cannot see inside scripts, so it does not replace permission rules. |
| Notification | Hook | Desktop notification (Linux/macOS/WSL) with a sound (Linux/macOS) when Claude needs you. On Linux a permission request stays on screen until closed. In tmux with `focus-events on`, nothing is sent while you are looking at that pane. `CLAUDE_NOTIFY_SOUND`: another sound file (Linux), or `off`. |

Feature ustida ishlash tartibi: `/prd` → `/plan-phase` → `/research` → `/issues` → `/implement` (har bir faza uchun) yoki `/afk` (hammasi birdaniga).

Misollar va muammolar yechimi bilan batafsil: [Foydalanish qo'llanmasi](docs/qollanma.md). AFK loop'ni terminaldan ishga tushirish: [AFK qo'llanmasi](docs/afk.md).

### frontend

Frontend loyihalar uchun (React, Next.js, Vue, Vite).

| Skill | Command | Description |
|-------|---------|-------------|
| **FSD** | `/fsd [vazifa]` | Soddalashtirilgan Feature-Sliced Design: tekis slice'lar, re-export fayllarsiz, har fayl ko'pi bilan 200 qator. Mos loyihada kod yozilganda o'zi ham ishga tushadi. |
| **Page** | `/page [vazifa]` | Sahifani accessibility, performance va SEO qoidalari bilan yozadi, ochiq sahifaga meta teglar va JSON-LD qo'yadi. Sahifa yozilganda o'zi ham ishga tushadi. |
| **Review** | `/frontend-review [papka, sahifa yoki URL] [--full] [--init]` | Kod, sahifa va UI/UX'ni tekshirib, `docs/review-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. `--full`: Lighthouse bilan. |

### expo

Expo (React Native) loyihalar uchun.

| Skill | Command | Description |
|-------|---------|-------------|
| **Architecture** | `/expo-architecture [vazifa]` | Router, tuzilish, paketlar, tezlik, token saqlash va EAS Update qoidalari. Expo kodi yozilganda o'zi ham ishga tushadi. |
| **Review** | `/expo-review [papka yoki ekran] [--init]` | `expo-doctor`, kod va mobil UI/UX'ni tekshirib, `docs/review-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |

### laravel

Laravel loyihalar uchun.

| Skill | Command | Description |
|-------|---------|-------------|
| **Architecture** | `/laravel-architecture [vazifa]` | FormRequest, DTO, Service, Action, Repository, Query, Job va interfeys qachon kerakligi. Laravel kodi yozilganda o'zi ham ishga tushadi. |
| **Review** | `/laravel-review [papka] [--init]` | Kodni tekshirib, `docs/review-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |

### nestjs

NestJS loyihalar uchun.

| Skill | Command | Description |
|-------|---------|-------------|
| **Architecture** | `/nestjs-architecture [vazifa]` | Modul, controller, DTO, service, use case, guard, queue va config qoidalari. NestJS kodi yozilganda o'zi ham ishga tushadi. |
| **Review** | `/nestjs-review [papka] [--init]` | Kodni tekshirib, `docs/review-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |

### server

Ishlab turgan backend'ni o'qiydigan MCP serverlar: Docker ichida, shu kompyuterda yoki SSH orqali. Alohida plugin, chunki MCP plugin yoqilgan har loyihada ishga tushadi.

| Nima | Turi | Description |
|---|---|---|
| `info` | MCP | `targets`, `status`, `logs`, `health`: konteyner va systemd holati, log va health. |
| `db` | MCP | `tables`, `describe`, `query`: PostgreSQL, faqat o'qish. Superuser bilan ishlamaydi. |
| `server-doctor` | Agent | Nosozlik sababini holat, log, baza va koddan topadi. |
| `/setup-server` | Skill | Loyihaga `.claude/server.json` yozadi. Har loyihada bir marta ishlatiladi. |
| `/new-mcp <nom> <vazifa>` | Skill | Shablondan yangi MCP server yaratib, ulaydi va tekshiradi. |

### Yozish → review → tuzatish

Yozish skill'lari faqat kod yozadi, review skill'lari faqat hisobot yozadi:

```
/laravel-architecture mijozlar CRUD          # yozish
/laravel-review                              # docs/review-<nom>.md
/laravel-architecture docs/review-<nom>.md   # hisobot bo'yicha tuzatish
```

Frontend va Expo hisobotidagi UI/UX bandlarini `/ui-ux-fix docs/review-<nom>.md` tuzatadi.

`--init` loyiha ildiziga `REVIEW.md` qo'yadi: `/code-review`, `/afk` va `/ralph` review'lari shu qoidalarga ham qaraydi. U hisobot emas, qoidalar ro'yxati.

## Installation

Add this repo as a marketplace, then install the plugins you need:

```bash
claude plugin marketplace add ziynatillohmuhammadjonov/claude-plugins
claude plugin install common@ziynatilloh-plugins
claude plugin install frontend@ziynatilloh-plugins
claude plugin install expo@ziynatilloh-plugins
claude plugin install laravel@ziynatilloh-plugins
claude plugin install nestjs@ziynatilloh-plugins
claude plugin install server@ziynatilloh-plugins
```

`frontend` and `expo` depend on `common`, which is installed with them.

To install from a local clone, pass its path instead: `claude plugin marketplace add /path/to/claude-plugins`.

To set up the status line on a new machine, run `/common:setup-statusline` once inside Claude Code.

## Requirements

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI
- `node` (used by the hooks, `/afk` and `/ralph`)
- `gh` CLI, authenticated (for `/git-pr`, `/issues`, `/implement`, and `/afk`)
- `timeout` and `flock` (for `/afk`)
- `notify-send` (Linux), `osascript` (macOS), or `powershell.exe` (WSL) for desktop notifications; `paplay`, `pw-play` or `ffplay` for the sound on Linux

## Development

CI runs on every pull request: script syntax, ShellCheck, tests and `claude plugin validate --strict`. To run the tests locally:

```bash
BASE_REF=origin/main node --test tests/*.test.js
```

When a plugin changes, raise its version in both `plugin.json` and `marketplace.json`: installed copies update only when the version changes.

## License

MIT

## Author

Ziynatilloh Muhammadjonov
