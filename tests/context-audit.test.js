const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

const script = path.join(__dirname, '../plugins/common/skills/slim-claude/scripts/context-audit.js')

function audit(files, target = 'repo') {
  const home = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'audit-')))
  fs.mkdirSync(path.join(home, 'repo'))
  for (const [name, text] of Object.entries(files)) {
    fs.mkdirSync(path.dirname(path.join(home, name)), { recursive: true })
    fs.writeFileSync(path.join(home, name), text)
  }
  const result = spawnSync(process.execPath, [script, path.join(home, target)], { encoding: 'utf8', env: { ...process.env, HOME: home } })
  fs.rmSync(home, { recursive: true })
  const section = (title) => result.stdout.split('\n## ').find((s) => s.startsWith(title)) || ''
  return { ...result, section, always: section('Har sessiyada'), later: section("Kerak bo'lganda") }
}

test('separates what loads at start from what loads later', () => {
  const r = audit({
    '.claude/CLAUDE.md': 'user',
    'repo/CLAUDE.md': 'root',
    'repo/.claude/rules/all.md': 'always',
    'repo/.claude/rules/api.md': '---\npaths:\n- "app/**"\n---\napi',
    'repo/.claude/plans/old.md': 'plan',
    'repo/web/CLAUDE.md': 'web',
    'repo/web/.claude/rules/ui.md': 'ui',
    'repo/node_modules/x/CLAUDE.md': 'x',
  })
  for (const f of ['~/.claude/CLAUDE.md', '  CLAUDE.md', '.claude/rules/all.md']) assert.ok(r.always.includes(f), f)
  for (const f of ['.claude/rules/api.md', 'web/CLAUDE.md', 'web/.claude/rules/ui.md']) assert.ok(r.later.includes(f) && !r.always.includes(f), f)
  assert.doesNotMatch(r.stdout, /node_modules|plans/)
})

test('counts imports, but not the ones in code', () => {
  const r = audit({
    'repo/CLAUDE.md': '@docs/a.md\n`@docs/b.md`\n```\n@docs/c.md\n```\n@docs/gone.md\n',
    'repo/docs/a.md': '@../CLAUDE.md', 'repo/docs/b.md': 'b', 'repo/docs/c.md': 'c',
  })
  assert.match(r.always, /docs\/a\.md {2}\(@import: CLAUDE\.md\)/)
  assert.doesNotMatch(r.always, /docs\/[bc]\.md/)
  assert.match(r.section('Topilmagan importlar'), /@docs\/gone\.md/)
})

test('HTML comments cost nothing', () => {
  assert.match(audit({ 'repo/CLAUDE.md': `<!--\n${'x'.repeat(700)}\n-->\n` }).always, /~0 token/)
})

test('a skill the user starts has no cost at start', () => {
  const r = audit({
    'repo/.claude/skills/a/SKILL.md': `---\nname: a\ndescription: ${'a'.repeat(350)}\n---\nbody`,
    'repo/.claude/skills/b/SKILL.md': `---\nname: b\ndescription: ${'b'.repeat(350)}\ndisable-model-invocation: true\n---\nbody`,
  })
  assert.match(r.stdout, /Har sessiyada: ~100 token/)
})

test('AGENTS.md counts only without CLAUDE.md', () => {
  assert.match(audit({ 'repo/AGENTS.md': 'a' }).always, /AGENTS\.md/)
  assert.doesNotMatch(audit({ 'repo/AGENTS.md': 'a', 'repo/CLAUDE.md': 'c' }).stdout, /AGENTS\.md/)
})

test('finds repeated lines, missing paths and long files', () => {
  const rule = '- Never trust the tenant id that comes from the frontend'
  const r = audit({
    'repo/CLAUDE.md': `${rule}\n\`src/gone.ts\` \`model/pay.ts\`\n${'x\n'.repeat(200)}`,
    'repo/web/CLAUDE.md': `${rule}\n`,
    'repo/web/src/model/pay.ts': '',
  })
  assert.match(r.section('Takrorlangan'), /CLAUDE\.md:1 = (web\/)?CLAUDE\.md:1/)
  assert.match(r.section("Topilmagan yo'llar"), /src\/gone\.ts/)
  assert.doesNotMatch(r.section("Topilmagan yo'llar"), /pay\.ts/)
  assert.match(r.section('Ogohlantirish'), /202 qator/)
})

test('works on ~/.claude and reports a wrong folder', () => {
  assert.match(audit({ '.claude/CLAUDE.md': 'u', '.claude/rules/a.md': 'r' }, '.claude').always, /rules\/a\.md/)
  assert.equal(audit({}, 'nope').status, 2)
})
