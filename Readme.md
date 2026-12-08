# Claude Code Plugins

A collection of [Claude Code](https://docs.anthropic.com/en/docs/claude-code) plugins that automate common development workflows: conventional commits, structured PRs, pre-PR linting, and desktop notifications.

## What's Inside

```
plugins/
  common/
    hooks/hooks.json         # Hook definitions (PreToolUse, Notification)
    bin/lint-before-pr.sh    # Auto-lint before opening a PR
    bin/notify-question.sh   # Desktop notification when Claude asks a question
    skills/
      commit/SKILL.md        # /commit — Conventional Commits skill
      pr/SKILL.md            # /pr — Structured PR creation skill
```

## Features

### Skills

| Skill | Command | Description |
|-------|---------|-------------|
| **Commit** | `/commit <description>` | Creates a git commit following [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/). Auto-detects type, scope, and handles AI/human authorship attribution. |
| **PR** | `/pr <description>` | Opens a GitHub PR with a Conventional Commits-style title and structured body (Summary, Changes, Test plan). Handles branch pushing and attribution. |

### Hooks

| Hook | Event | Description |
|------|-------|-------------|
| **Lint before PR** | `PreToolUse` (Bash) | Automatically runs the project's linter (`npm`, `pnpm`, `yarn`, `bun`, `eslint`, or `biome`) before `gh pr create`. Blocks the PR if lint fails. |
| **Notification** | `Notification` | Sends a desktop notification (Linux/macOS/WSL) when Claude is waiting for your input. |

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
- `jq` (used by hook scripts to parse JSON input)
- `gh` CLI (for the PR skill)
- `notify-send` (Linux), `osascript` (macOS), or `powershell.exe` (WSL) for desktop notifications

## License

MIT

## Author

Ziynatilloh Muhammadjonov
