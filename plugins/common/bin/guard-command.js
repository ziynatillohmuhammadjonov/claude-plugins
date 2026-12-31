#!/usr/bin/env node
// PreToolUse hook: stops commands that destroy data or published history.
// Asks the user, or denies when nobody is there (CLAUDE_UNATTENDED, set by afk and ralph).
// Best effort: it cannot see inside scripts such as `npm run db:reset`. Permission rules are the real boundary.

const ARTISAN = ['migrate:fresh', 'migrate:refresh', 'migrate:reset', 'db:wipe']
const NOT_RUN = ['echo', 'printf', 'grep', 'rg', 'man', 'which']
const SHELLS = /(^|\/)(ba|z|da)?sh$/

// Heredoc bodies are text (commit messages, files), not commands
const dropHeredocs = (s) => s.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n(?:[\s\S]*?\n)??[ \t]*\2(?=\s|\)|$)/g, '$3')

// Splits shell text into simple commands, each a list of words. Quoted text stays one word.
function parse(source) {
  const s = dropHeredocs(source)
  const commands = []
  const nested = []
  let words = []
  let word = null
  const endWord = () => { if (word !== null) words.push(word); word = null }
  const endCommand = () => { endWord(); if (words.length) commands.push(words); words = [] }

  for (let i = 0; i < s.length; i++) {
    const c = s[i]
    if (c === '\\') {
      if (s[i + 1] !== '\n') word = (word ?? '') + (s[i + 1] ?? '')
      i++
    } else if (c === "'" || c === '"') {
      let text = ''
      for (i++; i < s.length && s[i] !== c; i++) {
        if (c === '"' && s[i] === '\\') i++
        text += s[i] ?? ''
      }
      word = (word ?? '') + text
      // Double quotes still run $(...) and `...`
      if (c === '"') for (const m of text.matchAll(/\$\(([\s\S]*)\)|`([^`]*)`/g)) nested.push(m[1] ?? m[2])
    } else if (c === '#' && word === null) {
      while (i + 1 < s.length && s[i + 1] !== '\n') i++
    } else if (/[;&|\n()`]/.test(c)) {
      endCommand()
    } else if (/\s/.test(c)) {
      endWord()
    } else {
      word = (word ?? '') + c
    }
  }
  endCommand()
  return [...commands, ...nested.flatMap(parse)]
}

const flag = (args, short, ...long) => args.some((a) => long.includes(a.split('=')[0]) || new RegExp(`^-[a-zA-Z]*${short}`).test(a))

function danger(words) {
  const shell = words.findIndex((w) => SHELLS.test(w))
  if (shell >= 0) {
    const c = words.findIndex((w, i) => i > shell && /^-[a-z]*c$/.test(w))
    if (c >= 0) return find(words[c + 1] ?? '')
  }
  if (words[0] === 'eval') return find(words.slice(1).join(' '))
  if (NOT_RUN.includes(words[0])) return null

  const after = (name) => {
    const i = words.findIndex((w) => name.test(w))
    return i < 0 ? null : words.slice(i + 1)
  }

  const artisan = after(/(^|\/)artisan$/)?.find((w) => !w.startsWith('-'))
  if (ARTISAN.includes(artisan)) return `artisan ${artisan} bazadagi ma'lumotni o'chiradi`

  const prisma = after(/(^|\/)prisma(@[\w.-]+)?$/)
  if (prisma?.[0] === 'migrate' && prisma[1] === 'reset') return "prisma migrate reset bazadagi ma'lumotni o'chiradi"
  if (prisma?.[0] === 'db' && prisma.includes('--force-reset')) return "prisma db push --force-reset bazadagi ma'lumotni o'chiradi"

  const compose = after(/(^|\/)(docker-)?compose$/)
  const down = compose?.indexOf('down') ?? -1
  if (down >= 0 && flag(compose.slice(down + 1), 'v', '--volumes')) return "docker compose down -v volume'larni, ya'ni bazani o'chiradi"

  let git = after(/(^|\/)git$/)
  while (git?.[0]?.startsWith('-')) git = git.slice(/^-[Cc]$/.test(git[0]) ? 2 : 1)
  if (git?.[0] === 'push') {
    const args = git.slice(1)
    if (flag(args, 'f', '--force', '--force-with-lease') || args.some((a) => a.startsWith('+'))) return "force push GitHub'dagi commit'larni o'chirib yuborishi mumkin"
  }
  if (git?.[0] === 'reset' && git.includes('--hard')) return "git reset --hard commit qilinmagan o'zgarishlarni o'chiradi"
  return null
}

function find(command) {
  for (const words of parse(command)) {
    const reason = danger(words)
    if (reason) return reason
  }
  return null
}

function decide(input, env) {
  const reason = find(input.tool_input?.command ?? '')
  if (!reason) return null
  const alone = Boolean(env.CLAUDE_UNATTENDED)
  return {
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: alone ? 'deny' : 'ask',
      permissionDecisionReason: alone
        ? `Xavfli buyruq: ${reason}. Odamsiz rejimda taqiqlangan. Uni boshqa yo'l bilan bajarma. Usiz davom etib bo'lmasa, to'xta va sababini ayt.`
        : `Xavfli buyruq: ${reason}.`,
    },
  }
}

module.exports = { decide }

if (require.main === module) {
  const result = decide(JSON.parse(require('fs').readFileSync(0, 'utf8')), process.env)
  if (result) console.log(JSON.stringify(result))
}
