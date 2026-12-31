---
name: git-commit
description: "Git commit using Conventional Commits format. Use this skill whenever the user asks to commit changes, make a commit, save changes to git, or types /git-commit. Takes an argument describing the change — the skill figures out the right type, scope, and message. Handles staging, authorship (always the user alone), and creates the commit."
---

# Conventional Commit Skill

Create a git commit following the [Conventional Commits v1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) specification.

## Usage

```
/git-commit <description of the change>
```

The argument is a short, natural-language description of what changed. You will turn it into a proper conventional commit message.

## Commit Message Format

```
<type>[(scope)][!]: <description>

[optional body]

[optional footer(s)]
```

### Types

Pick the type that best describes the change:

| Type       | When to use                                      |
|------------|--------------------------------------------------|
| `feat`     | A new feature or capability                      |
| `fix`      | A bug fix                                        |
| `docs`     | Documentation only                               |
| `style`    | Formatting, whitespace, semicolons — no logic    |
| `refactor` | Code restructuring without behavior change       |
| `perf`     | Performance improvement                          |
| `test`     | Adding or updating tests                         |
| `build`    | Build system or external dependencies            |
| `ci`       | CI/CD configuration                              |
| `chore`    | Maintenance tasks, tooling, config               |
| `revert`   | Reverting a previous commit                      |

### Scope

Optional. A noun in parentheses naming the area of the codebase, e.g. `feat(auth):`, `fix(parser):`. Use it when the change is clearly scoped to one module, component, or subsystem. Skip it for broad or cross-cutting changes.

### Breaking Changes

If the change breaks backward compatibility, add `!` before the colon:
```
feat(api)!: remove deprecated endpoints
```
And optionally add a `BREAKING CHANGE:` footer with details.

## Workflow

Follow these steps in order:

### 1. Understand the changes

Run `git status` and `git diff` (both staged and unstaged) to see what actually changed. Read the diff carefully — the user's description is a hint, but the diff is the truth.

### 2. Determine type and scope

Based on the diff content:
- Pick the most accurate type from the table above
- Identify a scope if the changes are clearly localized
- Note if there's a breaking change

### 3. Write the commit message

- **Subject line**: `type[(scope)]: <concise description>` — imperative mood, lowercase, no period, under 72 characters
- **Body** (if needed): explain *why* the change was made, not *what* (the diff shows what). Wrap at 72 characters. Add a blank line between subject and body.
- **Footer** (if needed): `BREAKING CHANGE:`, `Refs:`, `Closes:`, etc.

### 4. Authorship

Commits belong to the user alone, via their git config. Never add a `Co-Authored-By: Claude` trailer or any other AI attribution line, no matter who wrote the code.

### 5. Stage and commit

```bash
# Stage only the files of this change, by path. Never `git add -A` or `git add .`
git add -- <file> <file>
git diff --cached --stat

# Commit with the message
git commit -m "$(cat <<'EOF'
<the commit message>
EOF
)"
```

- If the user has already staged files, commit only those, unless they ask for more.
- Leave unrelated changes alone and list them at the end. If they are separate finished work, offer a second commit.

Before staging, check for sensitive files (.env, credentials, secrets). If you spot any, warn the user and exclude them.

### 6. Confirm

Show the user what was committed: the commit hash, the message, and a summary of files changed.

## Examples

**Example 1:**
User says: `added login page`
Diff shows: new React component for login with form handling
Result:
```
feat(auth): add login page with form handling
```

**Example 2:**
User says: `fixed the crash when list is empty`
Diff shows: null check added in list renderer
Result:
```
fix(list): handle empty list without crashing
```

**Example 3:**
User says: `updated readme`
Diff shows: README.md changes
Result:
```
docs: update README
```

**Example 4:**
User says: `refactored database queries to use connection pool`
Diff shows: major restructuring of db module with breaking API change
Result:
```
refactor(db)!: replace direct connections with connection pool

Migrate all database access to use a shared connection pool,
reducing connection overhead and improving throughput.

BREAKING CHANGE: DatabaseClient constructor no longer accepts
connection strings directly. Use ConnectionPool.create() instead.
```
