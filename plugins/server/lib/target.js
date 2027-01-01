// Reads .claude/server.json and runs fixed commands on a target: this computer, a container, or a server over SSH.
// The file comes with the repository, so it may be someone else's: it can name things, but it cannot hold commands.
const fs = require('fs')
const path = require('path')
const { execFile } = require('child_process')

const project = process.env.CLAUDE_PROJECT_DIR || process.cwd()
const file = path.join(project, '.claude', 'server.json')
const NAME = /^[A-Za-z0-9][\w.@-]*$/ // never starts with "-", so it cannot become an option

function name(value, what) {
  if (typeof value !== 'string' || !NAME.test(value)) throw new Error(`.claude/server.json: wrong ${what}: ${JSON.stringify(value)}`)
  return value
}

function targets() {
  let text
  try { text = fs.readFileSync(file, 'utf8') } catch { throw new Error(`${file} not found. Create it with /server:setup-server`) }
  try { return JSON.parse(text).targets || {} } catch (error) { throw new Error(`${file}: ${error.message}`) }
}

function target(wanted) {
  const all = targets()
  const names = Object.keys(all)
  const key = wanted ?? names[0]
  if (!Object.hasOwn(all, key ?? '')) throw new Error(`Unknown target "${key ?? ''}". Available: ${names.join(', ') || 'none'}`)
  const t = all[key]
  if (t.ssh !== undefined) name(t.ssh, 'ssh')
  return { ...t, key }
}

const quote = (word) => `'${word.replaceAll("'", "'\\''")}'`

// Resolves with { ok, output }. Commands are lists of words, never shell text.
function run(t, words, { timeout = 15000, maxBuffer = 32 * 1024 * 1024 } = {}) {
  const [command, ...args] = t.ssh
    ? ['ssh', '-o', 'BatchMode=yes', '-o', 'ConnectTimeout=8', '--', t.ssh, words.map(quote).join(' ')]
    : words
  return new Promise((resolve) => {
    execFile(command, args, { cwd: project, timeout, maxBuffer }, (error, stdout, stderr) => {
      if (error?.code === 'ENOENT') return resolve({ ok: false, output: `${command} is not installed` })
      if (error?.code === 'ERR_CHILD_PROCESS_STDIO_MAXBUFFER') return resolve({ ok: false, output: 'Too much output: ask for less' })
      if (error?.killed) return resolve({ ok: false, output: `No answer in ${timeout / 1000} seconds` })
      // docker logs writes the container's stderr to stderr
      resolve({ ok: !error, output: [stdout, stderr].map((s) => s.trimEnd()).filter(Boolean).join('\n') })
    })
  })
}

// Best effort: hides common secrets in logs
const redact = (text) => text
  .replace(/\b(Bearer|Basic)\s+[\w.~+/=-]{8,}/gi, '$1 [hidden]')
  .replace(/\beyJ[\w-]+\.[\w-]+\.[\w-]+/g, '[hidden]')
  .replace(/((?:password|passwd|secret|token|api[_-]?key|authorization)["']?\s*(?:=>|[=:])\s*)("[^"]*"|'[^']*'|(?!\[hidden\]|(?:Bearer|Basic)\s)[^\s,;&}]+)/gi, '$1[hidden]')
  .replace(/(\w+:\/\/[^\s:/@]+:)[^\s@/]+@/g, '$1[hidden]@')

module.exports = { project, targets, target, name, run, redact }
