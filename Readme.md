# Claude Code Plugins

A collection of [Claude Code](https://docs.anthropic.com/en/docs/claude-code) plugins that automate common development workflows: conventional commits, structured PRs, pre-PR linting, and desktop notifications.

## What's Inside

```
plugins/
  common/                        # Umumiy — har qanday loyihada ishlaydi
    hooks/hooks.json
    bin/lint-before-pr.sh
    bin/notify-question.sh
    skills/
      commit/SKILL.md            # /commit — Conventional Commits
      pr/SKILL.md                # /pr — Structured PR creation
      prd/SKILL.md               # /prd — Feature talablari (PRD)
      feature/SKILL.md           # /feature — Feature texnik rejasi
      plan-phase/SKILL.md        # /plan-phase — PRD'ni fazalarga bo'lish
      research/SKILL.md          # /research — Reja bo'yicha texnik yechim tanlash
      issues/SKILL.md            # /issues — Rejadan GitHub milestone va issue'lar
      implement/SKILL.md         # /implement — Bitta fazani bajarib, PR ochish
      afk/SKILL.md               # /afk — Barcha fazalarni odamsiz bajarish (Ralph loop)
      ralph/SKILL.md             # /ralph — Zaxira loop: Stop hook'li klassik Ralph
      fixes/SKILL.md             # /fixes — Xatolarni topib hujjatlashtirish
      setup-hooks/SKILL.md       # /setup-hooks — Husky yoki PHP git hook'larini o'rnatish
      setup-statusline/SKILL.md  # /setup-statusline — Status line o'rnatish

  frontend/                      # Frontend loyihalar uchun
    skills/
      fsd/SKILL.md               # /fsd — Soddalashtirilgan Feature-Sliced Design
      page-check/SKILL.md        # /page-check — Accessibility, performance va SEO
      build/SKILL.md             # /build — Build runner
      test/SKILL.md              # /test — Test runner

  backend/                       # Backend loyihalar uchun
    skills/
      laravel/SKILL.md           # /laravel — Laravel qatlamlari
```

## Plugins

### common

Har qanday loyihada ishlaydigan umumiy toollar.

| Skill/Hook | Type | Description |
|------------|------|-------------|
| `/commit <description>` | Skill | Git commit following [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Auto-detects type and scope. |
| `/pr <description>` | Skill | GitHub PR with structured title and body (Summary, Changes, Test plan). |
| `/prd <feature>` | Skill | Feature talablarini `docs/prd-<nom>.md` ga yozadi. |
| `/feature <feature>` | Skill | Feature texnik rejasini `docs/feature-<nom>.md` ga yozadi. |
| `/plan-phase <PRD fayli>` | Skill | PRD'ni bajarish fazalariga bo'lib, `docs/plan-phase-<nom>.md` ga yozadi. |
| `/research <reja fayli>` | Skill | Reja bo'yicha texnik yechimlarni solishtirib, tanlovni `docs/research-<nom>.md` ga yozadi. Kod yozmaydi. |
| `/issues <reja fayli>` | Skill | Rejadagi fazalardan GitHub milestone, topshiriqlardan issue yaratadi. Avval tasdiq so'raydi. |
| `/implement <reja fayli> [faza]` | Skill | Bitta fazani bajaradi: branch ochadi, issue'larni birma-bir kodlab commit qiladi va PR ochadi. Merge qilmaydi. |
| `/afk <reja fayli> [parametrlar]` | Skill | Barcha fazalarni odamsiz bajaradigan loop'ga tayyorgarlikni tekshirib, terminal buyrug'ini beradi. Faza PR'lari `afk/<nom>` ga merge bo'ladi, `main` ga bitta yakuniy PR ochiladi. |
| `/ralph <reja fayli>` | Skill | `/afk` ning zaxirasi: Stop hook'li klassik Ralph loop. Loyihaga sozlama yozib, terminal buyrug'ini beradi. [Qo'llanma](docs/ralph.md). |
| `/fixes [qamrov]` | Skill | Xatolarni topib, har birini alohida `docs/fix-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |
| `/setup-hooks [js\|php]` | Skill | Git hook'larni o'rnatadi: JS/TS uchun Husky va lint-staged, PHP/Laravel uchun Pint. Har loyihada bir marta ishlatiladi. |
| `/setup-statusline` | Skill | Gruvbox ranglaridagi status line'ni (papka, git branch, model, kontekst foizi) `~/.claude/` ga o'rnatadi. Har kompyuterda bir marta ishlatiladi. |
| Lint before PR | Hook | Runs the project's linter before `gh pr create`. Blocks PR if lint fails. |
| Notification | Hook | Desktop notification (Linux/macOS/WSL) when Claude asks a question. |

Feature ustida ishlash tartibi: `/prd` → `/plan-phase` → `/research` → `/issues` → `/implement` (har bir faza uchun) yoki `/afk` (hammasi birdaniga).

Misollar va muammolar yechimi bilan batafsil: [Foydalanish qo'llanmasi](docs/qollanma.md). AFK loop'ni terminaldan ishga tushirish: [AFK qo'llanmasi](docs/afk.md).

### frontend

Frontend loyihalar uchun (React, Next.js, Vue, Vite).

| Skill | Command | Description |
|-------|---------|-------------|
| **FSD** | `/fsd [vazifa]` | Soddalashtirilgan Feature-Sliced Design: tekis slice'lar, re-export fayllarsiz, har fayl ko'pi bilan 200 qator. Mos loyihada kod yozilganda o'zi ham ishga tushadi. |
| **Page check** | `/page-check [sahifa yoki URL] [--full]` | Sahifani accessibility, performance va SEO bo'yicha tekshirib, tuzatadi, ochiq sahifaga meta teglar va JSON-LD qo'yadi. Sahifa yozilgach o'zi ham ishga tushadi. `--full`: Lighthouse bilan. |
| **Build** | `/build` | Detects package manager and framework, runs build, reports errors. |
| **Test** | `/test [pattern]` | Runs tests (Vitest, Jest, Playwright), reports failures. |

### backend

Backend loyihalar uchun (Laravel).

| Skill | Command | Description |
|-------|---------|-------------|
| **Laravel** | `/laravel [vazifa]` | FormRequest, DTO, Service, Action, Repository, Query va interfeys qachon kerakligi. Laravel kodi yozilganda o'zi ham ishga tushadi. |

## Installation

Add this repo as a marketplace, then install the plugins you need:

```bash
claude plugin marketplace add ziynatillohmuhammadjonov/claude-plugins
claude plugin install common@ziynatilloh-plugins
claude plugin install frontend@ziynatilloh-plugins
claude plugin install backend@ziynatilloh-plugins
```

To install from a local clone, pass its path instead: `claude plugin marketplace add /path/to/claude-plugins`.

To set up the status line on a new machine, run `/common:setup-statusline` once inside Claude Code.

## Requirements

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI
- `jq` or `node` (used by hook scripts to parse JSON)
- `gh` CLI, authenticated (for `/pr`, `/issues`, `/implement`, and `/afk`)
- `node`, `timeout`, and `flock` (for `/afk`)
- `notify-send` (Linux), `osascript` (macOS), or `powershell.exe` (WSL) for desktop notifications

## License

MIT

## Author

Ziynatilloh Muhammadjonov
