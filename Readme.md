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
      fixes/SKILL.md             # /fixes — Xatolarni topib hujjatlashtirish

  frontend/                      # Frontend loyihalar uchun
    skills/
      fsd/SKILL.md               # /fsd — Feature-Sliced Design generator
      build/SKILL.md             # /build — Build runner
      test/SKILL.md              # /test — Test runner
```

## Plugins

### common

Har qanday loyihada ishlaydigan umumiy toollar.

| Skill/Hook | Type | Description |
|------------|------|-------------|
| `/commit <description>` | Skill | Git commit following [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Auto-detects type, scope, authorship. |
| `/pr <description>` | Skill | GitHub PR with structured title and body (Summary, Changes, Test plan). |
| `/prd <feature>` | Skill | Feature talablarini `docs/prd-<nom>.md` ga yozadi. |
| `/feature <feature>` | Skill | Feature texnik rejasini `docs/feature-<nom>.md` ga yozadi. |
| `/plan-phase <PRD fayli>` | Skill | PRD'ni bajarish fazalariga bo'lib, `docs/plan-phase-<nom>.md` ga yozadi. |
| `/fixes [qamrov]` | Skill | Xatolarni topib, har birini alohida `docs/fix-<nom>.md` ga yozadi. Kodni o'zgartirmaydi. |
| Lint before PR | Hook | Runs the project's linter before `gh pr create`. Blocks PR if lint fails. |
| Notification | Hook | Desktop notification (Linux/macOS/WSL) when Claude asks a question. |

### frontend

Frontend loyihalar uchun (React, Next.js, Vue, Vite).

| Skill | Command | Description |
|-------|---------|-------------|
| **FSD** | `/fsd <layer> <name>` | Feature-Sliced Design slice generator. Layers: `page`, `widget`, `feature`, `entity`, `shared`. |
| **Build** | `/build` | Detects package manager and framework, runs build, reports errors. |
| **Test** | `/test [pattern]` | Runs tests (Vitest, Jest, Playwright), reports failures. |

## Installation

Clone this repo and install the plugin in your Claude Code project:

```bash
git clone https://github.com/ziynatillohmuhammadjonov/claude-plugins.git
cd your-project
claude plugin install /path/to/claude-plugins/plugins/common
```

Or add it directly to your project's `.claude/settings.json`:

```json
{
  "plugins": [
    "/path/to/claude-plugins/plugins/common"
  ]
}
```

## Requirements

- [Claude Code](https://docs.anthropic.com/en/docs/claude-code) CLI
- `jq` or `node` (used by hook scripts to parse JSON)
- `gh` CLI (for the PR skill)
- `notify-send` (Linux), `osascript` (macOS), or `powershell.exe` (WSL) for desktop notifications

## License

MIT

## Author

Ziynatilloh Muhammadjonov
