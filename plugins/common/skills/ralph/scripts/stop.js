// Ralph'ning Stop hook'i. Sessiya tugaganda GitHub holatiga qarab keyingi qadamni yozadi.
// Yangi sessiya OCHMAYDI: uni ralph.js ochadi. Hook ichidan `claude -p` ochilsa, PR va review
// sessiyalari ham hook'ni qayta ishga tushiradi va loop cheksiz bo'lib qoladi.
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')

const gh = (...args) =>
  execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

function openIssues(milestone) {
  const out = gh('issue', 'list', '--milestone', milestone, '--state', 'open',
    '--limit', '500', '--json', 'number,title')
  return JSON.parse(out).sort((a, b) => a.number - b.number)
}

function hasPr(branch) {
  return JSON.parse(gh('pr', 'list', '--head', branch, '--state', 'all', '--json', 'number')).length > 0
}

// Holat faylda emas, GitHub'da: shuning uchun qayta ishga tushirish xavfsiz.
function decide(config) {
  for (const [phase, { milestone, branch }] of config.phases.entries()) {
    const issues = openIssues(milestone)
    if (issues.length) return { type: 'issue', phase, issue: issues[0], left: issues.length }
    if (!hasPr(branch)) return { type: 'pr', phase }
  }
  return { type: 'done' }
}

// Yopilgan issue testlar yashil bo'lsagina tugagan. Qizil bo'lsa, issue qayta ochiladi.
function verify(config, step) {
  if (!config.check || step.type !== 'issue') return
  const { milestone } = config.phases[step.phase]
  if (openIssues(milestone).some((i) => i.number === step.issue.number)) return
  const run = spawnSync('bash', ['-c', config.check], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (run.status === 0) return
  const output = `${run.stdout || ''}${run.stderr || ''}`.slice(-3000)
  gh('issue', 'reopen', String(step.issue.number), '--comment',
    `Tekshiruv yiqildi: \`${config.check}\`\n\n~~~\n${output}\n~~~`)
}

module.exports = { decide, gh }

if (require.main === module) {
  // Oddiy sessiyada bu o'zgaruvchi yo'q, hook hech narsa qilmaydi.
  const file = process.env.RALPH_STATE
  if (!file) process.exit(0)
  const state = JSON.parse(fs.readFileSync(file, 'utf8'))
  let next
  try {
    verify(state.config, state.step)
    next = decide(state.config)
  } catch (e) {
    next = { type: 'stop', reason: `Stop hook xatosi: ${e.stderr || e.message}` }
  }
  fs.writeFileSync(file, JSON.stringify({ ...state, next }))
}
