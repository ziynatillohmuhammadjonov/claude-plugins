#!/usr/bin/env node
// Reports files that break the simplified FSD rules. Usage: fsd-check.js [src dir] [--all]
// Without --all only files changed since the last commit are checked. Exits with 1 on problems.
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const MAX_LINES = 200
const LAYERS = ['shared', 'entities', 'features', 'widgets', 'views', 'pages', 'screens', 'app']
const args = process.argv.slice(2)
const all = args.includes('--all')
const src = path.resolve(args.find((a) => !a.startsWith('--')) || 'src')

if (!fs.existsSync(src)) {
  console.error(`Papka topilmadi: ${src}`)
  process.exit(2)
}

const git = (...a) => execFileSync('git', ['-C', src, ...a], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
const isCode = (f) => /\.(tsx?|jsx?)$/.test(f) && !/\.d\.ts$|\.(gen|generated)\./.test(f)

function walk(dir) {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    if (e.name === 'node_modules' || e.name.startsWith('.')) return []
    const full = path.join(dir, e.name)
    return e.isDirectory() ? walk(full) : [full]
  })
}

function changed() {
  const list = (...a) => git(...a, '-z', '--', '.').split('\0').filter(Boolean)
  return [...list('diff', '--name-only', '--relative', '--diff-filter=d', 'HEAD'), ...list('ls-files', '--others', '--exclude-standard')]
    .map((f) => path.join(src, f))
}

let files
try {
  files = all ? walk(src) : changed()
} catch {
  console.error('Git tarixi o\'qilmadi, hamma fayl tekshiriladi')
  files = walk(src)
}
files = [...new Set(files)].filter(isCode)

// src/<layer>/<slice>/... ; shared and app have no slices
function place(file) {
  const [layer, slice] = path.relative(src, file).split(path.sep)
  return LAYERS.includes(layer) ? { layer, slice } : null
}

function target(spec, file) {
  if (spec.startsWith('.')) return place(path.resolve(path.dirname(file), spec))
  const match = spec.match(/^(?:@|~|src)\/(.+)$/)
  return match ? place(path.join(src, match[1])) : null
}

const problems = { long: [], empty: [], direction: [] }
for (const file of files) {
  const text = fs.readFileSync(file, 'utf8')
  const name = path.relative(src, file)
  const lines = text.replace(/\n$/, '').split('\n').length
  if (lines > MAX_LINES) problems.long.push(`${name}: ${lines} qator`)

  const code = text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  const rest = code
    .replace(/export\s+(?:type\s+)?(?:\*(?:\s+as\s+\w+)?|\{[^}]*\})\s*from\s*['"][^'"]+['"]\s*;?/g, '')
    .replace(/['"]use client['"]\s*;?/g, '')
  // Next.js reads route files by name, so a re-export can be needed there
  if (code.trim() && !rest.trim() && !name.startsWith(`app${path.sep}`)) problems.empty.push(name)

  const from = place(file)
  if (!from) continue
  for (const [statement, spec] of code.matchAll(/(?:import|export)\s[^'";]*?from\s*['"]([^'"]+)['"]/g)) {
    const to = target(spec, file)
    if (!to) continue
    const up = LAYERS.indexOf(to.layer) > LAYERS.indexOf(from.layer)
    const typeOnly = from.layer === 'entities' && /^import\s+type\s/.test(statement)
    // "@x" is the FSD public API for a neighbour entity
    const crossApi = to.layer === 'entities' && spec.includes('/@x/')
    const sideways = to.layer === from.layer && !['shared', 'app'].includes(to.layer) && to.slice !== from.slice && !typeOnly && !crossApi
    if (up || sideways) problems.direction.push(`${name} → ${spec}`)
  }
}

const titles = {
  long: `${MAX_LINES} qatordan oshgan`,
  empty: 'Faqat re-export qiladi',
  direction: 'Import yo\'nalishi buzilgan',
}
let count = 0
for (const [key, list] of Object.entries(problems)) {
  if (!list.length) continue
  count += list.length
  console.log(`${titles[key]} (${list.length}):\n${list.map((l) => `  ${l}`).join('\n')}\n`)
}
console.log(count ? `${files.length} fayldan ${count} ta muammo` : `${files.length} fayl: hammasi joyida`)
process.exit(count ? 1 : 0)
