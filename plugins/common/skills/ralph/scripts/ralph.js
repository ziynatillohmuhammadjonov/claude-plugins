// Ralph loop (zaxira variant). Loyiha papkasida: node ralph.js [--dry-run]
// Har qadamda bitta `claude -p` ochadi. Keyingi qadamni Stop hook (stop.js) yozadi;
// u yozmasa, loop to'xtaydi. Demak, xato bo'lsa sikl davom etmaydi, tugaydi.
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')
const path = require('path')
const { decide, gh } = require('./stop.js')

const PLUGIN_ROOT = path.resolve(__dirname, '../../..')
const die = (msg) => {
  console.error(`⛔ TO'XTADI: ${msg}`)
  process.exit(1)
}
const git = (...args) => execFileSync('git', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim()
const gitOk = (...args) => spawnSync('git', args, { stdio: 'ignore' }).status === 0

// Paket menejeri lock fayldan, buyruqlar package.json dan: `/afk` dagi tartib bilan bir xil.
function detectCheck() {
  if (!fs.existsSync('package.json')) die("package.json yo'q. Test buyrug'ini config'dagi check ga yozing")
  const locks = { 'pnpm-lock.yaml': 'pnpm', 'yarn.lock': 'yarn', 'bun.lock': 'bun', 'bun.lockb': 'bun', 'package-lock.json': 'npm' }
  const lock = Object.keys(locks).find((file) => fs.existsSync(file))
  const declared = JSON.parse(fs.readFileSync('package.json', 'utf8')).packageManager?.split('@')[0]
  const runner = locks[lock] || declared || 'npm'
  const helper = path.join(PLUGIN_ROOT, 'skills/afk/scripts/afk-helper.js')
  const scripts = execFileSync('node', [helper, 'scripts', 'package.json'], { encoding: 'utf8' }).split('\n').filter(Boolean)
  if (!scripts.includes('test')) die("package.json da test buyrug'i yo'q. Uni config'dagi check ga yozing")
  return scripts.map((name) => `${runner} run ${name}`).join(' && ')
}

function loadConfig() {
  if (!fs.existsSync('.claude/ralph.config.json')) die(".claude/ralph.config.json yo'q")
  if (!fs.existsSync('.claude/ralph.md')) die(".claude/ralph.md yo'q")
  let config
  try {
    config = JSON.parse(fs.readFileSync('.claude/ralph.config.json', 'utf8'))
  } catch (e) {
    die(`ralph.config.json noto'g'ri JSON: ${e.message}`)
  }
  config = { base: 'main', maxIterations: 10, maxAttempts: 2, maxTurns: 500, timeoutMinutes: 120, reviewModel: 'opus', ...config }
  for (const key of ['maxIterations', 'maxAttempts', 'maxTurns', 'timeoutMinutes'])
    if (!Number.isInteger(config[key]) || config[key] < 1) die(`${key} musbat butun son bo'lishi kerak`)
  if (typeof config.prompt !== 'string' || !config.prompt.includes('{issue}')) die("prompt'da {issue} bo'lishi kerak")
  if (!Array.isArray(config.phases) || !config.phases.length) die("phases bo'sh")
  for (const { milestone, branch } of config.phases) {
    if (!milestone || !branch) die('har fazada milestone va branch bo\'lishi kerak')
    if (branch === config.base) die(`faza branch'i ${config.base} bo'lishi mumkin emas`)
  }
  if (new Set(config.phases.map((p) => p.branch)).size !== config.phases.length)
    die("har fazaning branch'i alohida bo'lishi kerak")
  config.check ||= detectCheck()
  return config
}

function checkClean() {
  const dirty = git('status', '--porcelain')
  if (dirty) die(`commit qilinmagan o'zgarishlar bor. Ko'rib chiqing, commit yoki stash qiling:\n${dirty}`)
}

function checkout(branch, base) {
  checkClean()
  if (git('branch', '--show-current') === branch) return
  if (gitOk('rev-parse', '--verify', `refs/heads/${branch}`)) git('checkout', branch)
  else if (gitOk('rev-parse', '--verify', `refs/remotes/origin/${branch}`)) git('checkout', '--track', `origin/${branch}`)
  else git('checkout', '--no-track', '-b', branch, `origin/${base}`)
}

function claude(config, prompt, { model, env = {}, extra = [] } = {}) {
  const args = ['-p', prompt, '--plugin-dir', PLUGIN_ROOT, '--permission-mode', 'auto',
    '--max-turns', String(config.maxTurns), ...(model ? ['--model', model] : []), ...extra]
  const run = spawnSync('claude', args, {
    stdio: ['ignore', 'inherit', 'inherit'],
    env: { ...process.env, ...env },
    timeout: config.timeoutMinutes * 60000,
  })
  if (run.error?.code === 'ETIMEDOUT') return `sessiya ${config.timeoutMinutes} daqiqada tugamadi`
  if (run.error) return run.error.message
  return run.status === 0 ? null : `claude ${run.status ?? run.signal} kodi bilan tugadi`
}

function main() {
  const dryRun = process.argv.includes('--dry-run')
  if (process.env.RALPH_STATE) die("Ralph o'z ichidan ishga tushirildi")
  if (process.env.ANTHROPIC_API_KEY || process.env.ANTHROPIC_AUTH_TOKEN)
    die("ANTHROPIC_API_KEY yoki ANTHROPIC_AUTH_TOKEN o'rnatilgan: obuna o'rniga API uchun pul yechiladi")
  process.chdir(git('rev-parse', '--show-toplevel'))
  const config = loadConfig()

  // Ralph fayllari commit'ga tushmasin
  const exclude = git('rev-parse', '--git-path', 'info/exclude')
  if (!fs.existsSync(exclude) || !fs.readFileSync(exclude, 'utf8').includes('.claude/ralph.')) {
    fs.mkdirSync(path.dirname(exclude), { recursive: true })
    fs.appendFileSync(exclude, '\n.claude/ralph.*\n')
  }

  git('fetch', '--quiet', 'origin')
  if (!gitOk('rev-parse', '--verify', `refs/remotes/origin/${config.base}`)) die(`origin/${config.base} yo'q`)
  const known = gh('api', 'repos/{owner}/{repo}/milestones?state=all&per_page=100', '--paginate', '--jq', '.[].title').split('\n')
  for (const { milestone } of config.phases)
    if (!known.includes(milestone)) die(`GitHub'da bunday milestone yo'q: ${milestone}`)
  checkClean()

  let step = decide(config)
  if (dryRun) {
    config.phases.forEach((p, i) => console.log(`Faza ${i + 1}: ${p.milestone} → ${p.branch}`))
    console.log(`Test: ${config.check}`)
    console.log(`Model: ${config.model || 'Claude sozlamasidagi'}, review: ${config.reviewModel}`)
    console.log(`Chegara: ${config.maxIterations} qadam, issue'ga ${config.maxAttempts} urinish, sessiyaga ${config.timeoutMinutes} daqiqa`)
    console.log(`Birinchi qadam: ${step.type}${step.issue ? ` #${step.issue.number} ${step.issue.title}` : ''}`)
    return
  }

  const stateFile = path.resolve('.claude/ralph.state.json')
  const hook = { type: 'command', command: `node "${path.join(__dirname, 'stop.js')}"`, timeout: 1800 }
  const settings = JSON.stringify({ hooks: { Stop: [{ hooks: [hook] }] } })
  const attempts = {}

  for (let i = 1; step.type !== 'done'; i++) {
    if (step.type === 'stop') die(step.reason)
    if (i > config.maxIterations) die(`${config.maxIterations} qadam chegarasi. Davom etish uchun buyruqni qayta bering`)
    const { milestone, branch } = config.phases[step.phase]
    const key = step.type === 'issue' ? `issue #${step.issue.number}` : `PR (${branch})`
    attempts[key] = (attempts[key] || 0) + 1
    if (attempts[key] > config.maxAttempts) die(`${key} ${config.maxAttempts} urinishda tugamadi`)
    checkout(branch, config.base)
    console.log(`\n🔄 ${i}/${config.maxIterations} · Faza ${step.phase + 1}: ${milestone} · ${key}${step.issue ? ` ${step.issue.title} · qoldi: ${step.left}` : ''}`)

    if (step.type === 'issue') {
      const values = { milestone, branch, issue: String(step.issue.number) }
      const prompt = config.prompt.replace(/\{(milestone|branch|issue)\}/g, (_, k) => values[k]) +
        `\n\nTekshiruv buyrug'i: ${config.check}`
      fs.writeFileSync(stateFile, JSON.stringify({ config, step }))
      const error = claude(config, prompt, { model: config.model, env: { RALPH_STATE: stateFile }, extra: ['--settings', settings] })
      if (error) die(error)
      const { next } = JSON.parse(fs.readFileSync(stateFile, 'utf8'))
      if (!next) die("Stop hook keyingi qadamni yozmadi")
      step = next
      continue
    }

    // PR va review sessiyalariga hook ulanmaydi: ular loop'ni qayta boshlay olmaydi.
    const error = claude(config, `/common:pr ${branch} branch'idan ${config.base} ga PR och. Milestone: ${milestone}. Merge qilma.`, { model: config.model })
    if (error) die(error)
    const next = decide(config)
    if (next.type === 'pr' && next.phase === step.phase) {
      step = next // PR ochilmadi: urinishlar soni yuqorida cheklangan
      continue
    }
    console.log(`\n🔍 Review (${config.reviewModel}): ${branch}`)
    const reviewError = claude(config, `${branch} branch'idan ochilgan PR'ni batafsil review qil: arxitektura, to'g'rilik, xavfsizlik, tezlik, docs/ dagi PRD va milestone '${milestone}' issue'lari talablariga moslik. Topilganlarni gh orqali PR'ga izoh qilib yoz. Kodni o'zgartirma, PR'ni merge qilma.`, { model: config.reviewModel })
    if (reviewError) console.error(`⚠️ Review tugamadi: ${reviewError}`)
    step = next
  }
  console.log("\n🎉 Hamma faza tugadi. PR'larni ko'rib, o'zingiz merge qiling.")
}

try {
  main()
} catch (e) {
  die(e.stderr || e.message)
}
