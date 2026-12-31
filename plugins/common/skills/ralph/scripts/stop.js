// Ralph'ning Stop hook'i. Sessiya tugaganda GitHub holatiga qarab keyingi qadamni yozadi.
// Yangi sessiya OCHMAYDI: uni ralph.js ochadi. Hook ichidan `claude -p` ochilsa, PR va review
// sessiyalari ham hook'ni qayta ishga tushiradi va loop cheksiz bo'lib qoladi.
const { execFileSync, spawnSync } = require('child_process')
const fs = require('fs')

const gh = (...args) =>
  execFileSync('gh', args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

// `gh issue list --milestone` qidiruv indeksidan o'qiydi va u kechikadi: yangi yopilgan issue ochiq
// ko'rinishi mumkin. Shuning uchun milestone raqami bilan to'g'ridan-to'g'ri REST API.
function issuesOf({ number }, state) {
  const out = gh('api', '--paginate', `repos/{owner}/{repo}/issues?milestone=${number}&state=${state}&per_page=100`,
    '--jq', '.[] | select(.pull_request | not) | {number, title, body} | tojson')
  return out.split('\n').filter(Boolean).map((line) => JSON.parse(line)).sort((a, b) => a.number - b.number)
}

function findPr(branch) {
  const prs = JSON.parse(gh('pr', 'list', '--head', branch, '--state', 'all', '--json', 'number,state,headRefOid'))
  return prs.find((pr) => pr.state === 'OPEN') || prs[0]
}

// Review'dan o'tgani PR izohida commit bilan yoziladi: keyin commit qo'shilsa, review qaytadan bo'ladi.
const passMark = (sha) => `<!-- ralph-review: pass ${sha} -->`
function isReviewed(pr) {
  const { comments } = JSON.parse(gh('pr', 'view', String(pr.number), '--json', 'comments'))
  return comments.some((c) => c.viewerDidAuthor && c.body.includes(passMark(pr.headRefOid)))
}

// Holat faylda emas, GitHub'da: shuning uchun qayta ishga tushirish xavfsiz.
function decide(config) {
  for (const [phase, item] of config.phases.entries()) {
    const issues = issuesOf(item, 'open')
    if (issues.length) {
      const { number, title } = issues[0]
      return { type: 'issue', phase, issue: { number, title }, left: issues.length }
    }
    const pr = findPr(item.branch)
    if (!pr) return { type: 'pr', phase }
    if (pr.state === 'OPEN' && !isReviewed(pr)) return { type: 'review', phase, pr: pr.number }
  }
  return { type: 'done' }
}

// Tekshiruv yashil bo'lsa null, aks holda xato matni
function runCheck(config) {
  const run = spawnSync('bash', ['-c', config.check], { encoding: 'utf8', maxBuffer: 1 << 28 })
  if (run.status === 0) return null
  const output = `${run.stdout || ''}${run.stderr || ''}`.slice(-3000)
  return `Tekshiruv yiqildi: \`${config.check}\`\n\n~~~\n${output}\n~~~`
}

// Yopilgan issue testlar yashil bo'lsagina tugagan. Qizil bo'lsa, issue qayta ochiladi.
function verify(config, step) {
  if (step.type !== 'issue') return
  if (issuesOf(config.phases[step.phase], 'open').some((i) => i.number === step.issue.number)) return
  const failure = runCheck(config)
  if (failure) gh('issue', 'reopen', String(step.issue.number), '--comment', failure)
}

module.exports = { decide, gh, issuesOf, passMark, runCheck }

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
