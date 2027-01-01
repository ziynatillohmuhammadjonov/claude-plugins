#!/usr/bin/env node
// Shows what Claude Code loads from a project's instruction files, when, and roughly how many tokens it costs.
// Usage: context-audit.js [folder]   (a project, a package of a monorepo, a plugin, or ~/.claude)
// Read-only. Loading rules: https://code.claude.com/docs/en/memory
const fs = require('fs')
const os = require('os')
const path = require('path')

const root = path.resolve(process.argv[2] || '.')
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Papka topilmadi: ${root}`)
  process.exit(2)
}
const home = os.homedir()
const SKIP = new Set(['node_modules', 'vendor', 'dist', 'build', 'out', 'coverage', 'target'])
const CONFIG = ['rules', 'skills', 'agents', 'commands']
const MAX_LINES = 200
const MAX_DESCRIPTION = 1536 // Claude Code cuts longer ones in the skill list
const START = 'har sessiyada'
const LATER = 'kerak bo\'lganda'
const PLUGIN = 'plugin o\'rnatilganda'
const MAX_ROWS = 20

const read = (file) => { try { return fs.readFileSync(file, 'utf8') } catch { return null } }
const count = (text) => text.replace(/\n$/, '').split('\n').length
const tokens = (text) => Math.round(text.length / 3.5)
const label = (file) => {
  const rel = path.relative(root, file)
  return rel.startsWith('..') && file.startsWith(home + path.sep) ? `~/${path.relative(home, file)}` : rel
}

// Calls fn for each line with a flag for fenced code
function eachLine(text, fn) {
  let fence = ''
  text.split('\n').forEach((line, i) => {
    const mark = line.match(/^\s*(`{3,}|~{3,})/)?.[1]
    if (mark && !fence) { fence = mark; return fn(line, true, i + 1) }
    if (mark && mark[0] === fence[0] && mark.length >= fence.length) { fence = ''; return fn(line, true, i + 1) }
    fn(line, Boolean(fence), i + 1)
  })
}

// Block-level HTML comments never reach Claude's context
function withoutComments(text) {
  const kept = []
  let comment = false
  eachLine(text, (line, code) => {
    if (!comment && !code && /^\s*<!--/.test(line)) comment = true
    if (!comment) return kept.push(line)
    if (line.includes('-->')) comment = false
  })
  return kept.join('\n')
}

function frontmatter(text) {
  const head = text.match(/^---\r?\n([\s\S]*?)\r?\n---/)?.[1] || ''
  const value = (key) => {
    const found = head.match(new RegExp(`^${key}:[ \\t]*(.*(?:\\r?\\n(?:[ \\t]+|- ).*)*)`, 'm'))?.[1]
    return found?.replace(/\s+/g, ' ').replace(/^[>|][+-]? /, '').trim()
  }
  return { value, body: text.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n?/, '') }
}

const seen = new Set()
function walk(dir, found, config = false) {
  let real, entries
  try { real = fs.realpathSync(dir); entries = fs.readdirSync(dir, { withFileTypes: true }) } catch { return found }
  if (seen.has(real)) return found
  seen.add(real)
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    if (config && entry.name.startsWith('.')) continue
    const file = path.join(dir, entry.name)
    let kind = entry
    // Rules and skills are often shared through symlinks
    if (entry.isSymbolicLink()) { try { kind = fs.statSync(file) } catch { continue } }
    if (kind.isFile()) found.push(file)
    if (!kind.isDirectory() || (entry.isSymbolicLink() && !config)) continue
    if (path.basename(dir) === '.claude' && !config) {
      // The rest of .claude (plans, logs, worktrees) does not load by itself
      if (CONFIG.includes(entry.name)) walk(file, found, true)
    } else if (config || entry.name === '.claude' || !(SKIP.has(entry.name) || entry.name.startsWith('.'))) walk(file, found, config)
  }
  return found
}

const files = walk(root, [])
const isUserDir = path.basename(root) === '.claude'
const above = []
if (!isUserDir) {
  for (let dir = path.dirname(root); dir !== path.dirname(dir); dir = path.dirname(dir)) {
    for (const name of ['CLAUDE.md', '.claude/CLAUDE.md', 'CLAUDE.local.md']) {
      const file = path.join(dir, name)
      if (read(file) !== null) above.push(file)
    }
    walk(path.join(dir, '.claude', 'rules'), above, true)
  }
  const user = path.join(home, '.claude')
  if (!above.includes(path.join(user, 'CLAUDE.md')) && read(path.join(user, 'CLAUDE.md')) !== null) above.push(path.join(user, 'CLAUDE.md'))
  walk(path.join(user, 'rules'), above, true)
}

const rows = [] // { file, when, cost, call, lines, note }
const memory = [] // files whose text is instructions: { file, text }
const broken = []
const isClaude = (file) => /^CLAUDE(\.local)?\.md$/.test(path.basename(file))
const inRoot = (file) => [root, path.join(root, '.claude')].includes(path.dirname(file))
const hasClaude = [...above, ...files.filter(inRoot)].some((f) => isClaude(f) && !f.startsWith(path.join(home, '.claude')))

function addMemory(file, when, note = '', hops = 0, from = new Set()) {
  const raw = read(file)
  if (raw === null || from.has(file)) return
  const text = withoutComments(raw)
  rows.push({ file, when, cost: tokens(text), call: 0, lines: count(raw), note })
  if (!memory.some((m) => m.file === file)) memory.push({ file, text: raw })
  if (hops === 4) return
  eachLine(text, (line, code) => {
    if (code) return
    for (const [, target] of line.replace(/`[^`]*`/g, '').matchAll(/(?:^|\s)@((?:\\ |[^\s\\])+)/g)) {
      const name = target.replace(/\\ /g, ' ').replace(/[.,;:)]+$/, '')
      const full = name.startsWith('~/') ? path.join(home, name.slice(2)) : path.resolve(path.dirname(file), name)
      if (fs.existsSync(full) && fs.statSync(full).isFile()) addMemory(full, when, `@import: ${label(file)}`, hops + 1, new Set([...from, file]))
      else if (/\.md$/.test(name)) broken.push(`${label(file)}: @${name}`)
    }
  })
}

for (const file of [...above, ...files]) {
  const rel = path.relative(root, file)
  const nested = !rel.startsWith('..') && !(isUserDir || path.dirname(rel) === '.' || rel.startsWith(`.claude${path.sep}`))
  const parts = (isUserDir ? `.claude/${rel}` : file).split(path.sep).join('/')
  const when = nested ? LATER : START
  if (isClaude(file)) addMemory(file, when)
  else if (path.basename(file) === 'AGENTS.md' && !hasClaude) addMemory(file, when)
  else if (/\/\.claude\/rules\/.+\.md$/.test(`/${parts}`)) {
    const paths = frontmatter(read(file) || '').value('paths')
    addMemory(file, paths ? LATER : when, paths ? `paths: ${paths}` : 'paths yo\'q')
  } else {
    const skill = /\/skills\/.+\/SKILL\.md$/.test(`/${parts}`)
    if (!skill && !/\/(\.claude\/)?(agents|commands)\/.+\.md$/.test(`/${parts}`)) continue
    const text = read(file) || ''
    const { value, body } = frontmatter(text)
    if (!skill && !/\/\.claude\//.test(`/${parts}`) && !value('description')) continue
    const hidden = value('disable-model-invocation') === 'true'
    const description = [value('description'), value('when_to_use')].filter(Boolean).join(' ')
    rows.push({
      file, when: /\/\.claude\//.test(`/${parts}`) ? when : PLUGIN, lines: count(text), call: tokens(body), tool: true,
      cost: hidden ? 0 : tokens(description.slice(0, MAX_DESCRIPTION)),
      note: hidden ? 'faqat foydalanuvchi chaqiradi' : description.length > MAX_DESCRIPTION ? `description ${description.length} belgi, kesiladi` : '',
    })
  }
}

const print = (title, list) => { if (list.length) console.log(`\n## ${title}\n${list.join('\n')}`) }
const sum = (list) => list.reduce((n, r) => n + r.cost, 0)
const bySize = (list) => [...list].sort((a, b) => b.cost - a.cost || b.call - a.call)
const instructions = rows.filter((r) => !r.tool)
const tools = rows.filter((r) => r.tool)
const show = (r) => `~${r.cost} token, ${r.lines} qator  ${label(r.file)}${r.note ? `  (${r.note})` : ''}`

console.log(`# ${root}`)
if (!rows.length) {
  console.log("\nClaude ko'rsatma fayllari topilmadi")
  process.exit(0)
}
const always = rows.filter((r) => r.when === START)
console.log(`\nHar sessiyada: ~${sum(always)} token (ko'rsatmalar ~${sum(always.filter((r) => !r.tool))}, skill va agent tavsiflari ~${sum(always.filter((r) => r.tool))})`)
console.log(`Kerak bo'lganda: ~${sum(rows.filter((r) => r.when === LATER))} token`)
console.log('Token soni taxminiy (belgi / 3.5). Aniq son: /context')

print('Har sessiyada yuklanadi', bySize(instructions.filter((r) => r.when === START)).map(show))
print("Kerak bo'lganda yuklanadi", bySize(instructions.filter((r) => r.when === LATER)).map(show))
const showTools = (title, list) => print(`${title} (tavsif / chaqirilganda)`, [
  ...bySize(list).slice(0, MAX_ROWS).map((r) => `~${r.cost} / ~${r.call} token, ${r.lines} qator  ${label(r.file)}${r.note ? `  (${r.note})` : ''}`),
  ...(list.length > MAX_ROWS ? [`... yana ${list.length - MAX_ROWS} ta`] : []),
])
showTools('Skill, agent va buyruqlar', tools.filter((r) => r.when !== PLUGIN))
showTools(`Plugin skill va agentlari, o'rnatilganda har sessiyada ~${sum(tools.filter((r) => r.when === PLUGIN))} token`, tools.filter((r) => r.when === PLUGIN))

// Sections: where the size is
const sections = []
for (const { file, text } of memory) {
  let current
  eachLine(text, (line, code, n) => {
    if (!code && /^#{1,3} /.test(line)) sections.push(current = { file, title: line, from: n, to: n, size: 0 })
    if (current) { current.size += line.length + 1; if (line.trim()) current.to = n }
  })
}
print("Eng katta bo'limlar", sections.filter((s) => s.size >= 400).sort((a, b) => b.size - a.size).slice(0, 15)
  .map((s) => `~${Math.round(s.size / 3.5)} token  ${label(s.file)}:${s.from}-${s.to}  ${s.title}`))

const lines = new Map()
for (const { file, text } of memory) {
  eachLine(text, (line, code, n) => {
    const key = line.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, ' ').trim()
    if (key.length >= 40) lines.set(key, [...(lines.get(key) || []), { at: `${label(file)}:${n}`, line: line.trim() }])
  })
}
print('Takrorlangan qatorlar', [...lines.values()].filter((l) => l.length > 1).slice(0, 20)
  .map((l) => `${l.map((x) => x.at).join(' = ')}  ${l[0].line.slice(0, 80)}`))

// Paths in backticks that do not exist: a hint, the text may mean another folder
const missing = new Set()
const known = files.map((f) => `/${path.relative(root, f).split(path.sep).join('/')}`)
for (const { file, text } of memory) {
  eachLine(text, (line, code, n) => {
    if (code) return
    for (const [, ref] of line.matchAll(/`([\w.@()[\]-]+(?:\/[\w.@()[\]-]+)*\/?)`/g)) {
      if (!ref.includes('/') || !/(\/|\.(md|jsx?|tsx?|mjs|cjs|json|ya?ml|php|py|go|rs|sh|sql|css|prisma))$/.test(ref)) continue
      if (ref === '@/' || ref.startsWith('./')) continue
      const bases = file.startsWith(root + path.sep) ? [root, path.dirname(file)] : [path.dirname(file)]
      if (bases.some((base) => fs.existsSync(path.join(base, ref)))) continue
      // Often written from src/ or app/: accept any project path that ends this way
      const tail = ref.replace(/^@\//, '')
      if (!known.some((f) => tail.endsWith('/') ? f.includes(`/${tail}`) : f.endsWith(`/${tail}`))) missing.add(`${label(file)}:${n}  ${ref}`)
    }
  })
}
print("Topilmagan yo'llar (tekshir: eskirgan bo'lishi mumkin)", [...missing].slice(0, 20))
print('Topilmagan importlar', [...new Set(broken)])
print('Ogohlantirish', instructions.filter((r) => r.lines > MAX_LINES).map((r) => `${label(r.file)}: ${r.lines} qator, tavsiya ${MAX_LINES} dan kam`))
