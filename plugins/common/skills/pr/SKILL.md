---
name: pr
description: "Create a GitHub pull request with a Conventional Commits-style title and structured description. Use this skill whenever the user asks to open a PR, create a pull request, push and open a PR, or types /pr. Takes an argument describing the change — the skill figures out the right type, scope, title, and body. Handles pushing the branch and proper authorship attribution (AI vs human)."
---

# Pull Request Skill

Create a GitHub pull request following the Conventional Commits style for the title and a structured body.

## Usage

```
/pr <description of the change>
```

The argument is a natural-language description of what this PR does. You will turn it into a proper PR title and body.

## PR Title Format

Same as a Conventional Commits subject line:

```
<type>[(scope)][!]: <description>
```

### Types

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

Optional noun in parentheses naming the area of the codebase, e.g. `feat(auth):`. Use when changes are clearly scoped to one module. Skip for broad changes.

### Breaking Changes

Add `!` before the colon if backward compatibility breaks: `feat(api)!: remove deprecated endpoints`

## PR Body Format

Always use this structure:

```markdown
## Summary
<1-3 bullet points explaining what changed and why>

## Changes
<bullet list of specific changes, grouped by area if needed>

## Test plan
<how to verify this works — manual steps, automated tests, or both>
```

Add these optional sections only when relevant:
- **Breaking changes** — what breaks and how to migrate
- **Screenshots** — if there are UI changes
- **Related issues** — `Closes #123`, `Refs #456`

## Workflow

Follow these steps in order:

### 1. Understand the full change

```bash
git status
git log --oneline main..HEAD   # or the base branch
git diff main...HEAD
```

Look at ALL commits on the branch, not just the latest one. The PR covers everything since it diverged from the base branch.

### 2. Determine type, scope, and title

Based on the full diff:
- Pick the most accurate type
- Identify a scope if changes are localized
- Write a title under 70 characters, imperative mood, lowercase after the colon

### 3. Write the body

- **Summary**: the *why* — what problem this solves or what it enables, in 1-3 bullets
- **Changes**: the *what* — specific things that changed, organized logically
- **Test plan**: how a reviewer can verify correctness

### 4. Determine authorship attribution

Look at the conversation history to figure out who made the changes:

- **AI-authored**: Claude wrote the code in this session. Add at the end of the body:
  ```
  🤖 Generated with [Claude Code](https://claude.com/claude-code)
  ```

- **Human-authored**: The user wrote the code themselves. Do NOT add the Claude attribution line — the PR belongs to the user alone.

When in doubt (mixed authorship), add the attribution — better to credit AI involvement than to hide it.

### 5. Push and create the PR

```bash
# Check if branch tracks a remote
git status -sb

# Push with upstream tracking if needed
git push -u origin HEAD

# Create the PR
gh pr create --title "<title>" --body "$(cat <<'EOF'
<the PR body>
EOF
)"
```

If the current branch is `main` or `master`, create a new branch first from the current state:
```bash
git checkout -b <descriptive-branch-name>
```

### 6. Confirm

Show the user the PR URL and a summary of what was included.

## Examples

**Example 1:**
User says: `login sahifasini qo'shdim`
Branch has: new login component, route, and tests
Result:
```
Title: feat(auth): add login page

Body:
## Summary
- Add user login page with email/password authentication

## Changes
- New `LoginPage` component with form validation
- Add `/login` route to the router
- Add unit tests for login form

## Test plan
- Navigate to `/login` and verify the form renders
- Submit with valid credentials and verify redirect
- Submit with invalid credentials and verify error message
```

**Example 2:**
User says: `fixed pagination bug`
Branch has: one commit fixing off-by-one in pagination
Result:
```
Title: fix(pagination): correct off-by-one error on last page

Body:
## Summary
- Fix pagination showing empty last page when total items
  is exactly divisible by page size

## Changes
- Fix boundary calculation in `usePagination` hook
- Add edge case test for exact page boundary

## Test plan
- [ ] Create a list with exactly 10 items, page size 5
- [ ] Verify page 2 shows items 6-10
- [ ] Verify there is no empty page 3
```

**Example 3:**
User says: `API v2 ga o'tkazish`
Branch has: breaking API changes across multiple commits
Result:
```
Title: feat(api)!: migrate to v2 endpoints

Body:
## Summary
- Migrate all API endpoints from v1 to v2 schema
- This is a breaking change for all API consumers

## Changes
- Replace `/api/v1/*` routes with `/api/v2/*`
- Update request/response schemas to v2 format
- Add v1→v2 migration guide to docs
- Remove deprecated v1 middleware

## Breaking changes
- All `/api/v1/*` endpoints are removed
- Response envelope changed from `{data, error}` to `{result, errors[]}`
- Auth header changed from `X-API-Key` to `Authorization: Bearer`

## Test plan
- [ ] Run full API test suite
- [ ] Verify v2 endpoints return correct schema
- [ ] Confirm v1 endpoints return 410 Gone
```
