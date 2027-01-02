const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { execFileSync, spawnSync } = require('child_process')

const plugin = path.join(__dirname, '../plugins/common')
const helper = path.join(plugin, 'skills/afk/scripts/afk-helper.js')
const source = fs.readFileSync(path.join(plugin, 'skills/afk/scripts/afk.sh'), 'utf8')
const body = source.match(/^work_flags\(\) \{[\s\S]*?^\}/m)[0]
const temp = () => fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'afk-')))

function flags(checks, { noSandbox = 0, state = temp(), tree = temp() } = {}) {
  const out = execFileSync('bash', ['-c', `helper() { node "$HELPER" "$@"; }\n${body}\nCHECKS=("$@"); work_flags; printf '%s\\0' "\${WORK_FLAGS[@]}"`, 'bash', ...checks],
    { env: { ...process.env, PLUGIN_ROOT: plugin, HELPER: helper, STATE: state, TREE: tree, NO_SANDBOX: String(noSandbox) }, encoding: 'utf8' }).split('\0')
  const { sandbox, permissions, hooks } = JSON.parse(out[3])
  return { state, tree, prompt: out[1], sandbox, permissions, hooks, rest: out.slice(4, -1) }
}

test('only the check scripts leave the sandbox, and they are allowed to run', () => {
  const docker = 'docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/app image php artisan test'
  const { state, prompt, sandbox, permissions, rest } = flags([docker, 'cd web && npm test'])
  const scripts = [1, 2].map((n) => `bash ${state}/checks/check-${n}.sh`)
  assert.deepEqual(sandbox, { excludedCommands: scripts.map((s) => `${s} *`), filesystem: { denyWrite: [`${state}/checks`] } })
  assert.deepEqual(permissions, { allow: scripts.map((s) => `Bash(${s} *)`), deny: [`Edit(/${state}/checks/**)`] })
  // Without it blockReadsOutsideWorkingDirectories overrides the allow rules
  assert.deepEqual(rest, ['--add-dir', `${state}/checks`])
  assert.ok(prompt.includes(`- ${scripts[0]} → ${docker}\n`) && prompt.includes(`- ${scripts[1]} → cd web && npm test`))
  assert.match(prompt, /Sandbox yoqilgan/)
})

test('a check script runs the command in the project folder, with extra arguments', () => {
  const { state, tree } = flags([`printf '%s|' "$PWD" "$(echo it\\'s)"`, 'false'])
  const run = (n, ...args) => spawnSync('bash', [`${state}/checks/check-${n}.sh`, ...args], { cwd: '/', encoding: 'utf8' })
  assert.equal(run(1).stdout, `${tree}|it's|`)
  assert.equal(run(1, '--filter', 'a b; $(id)').stdout, `${tree}|it's|--filter|a b; $(id)|`)
  assert.equal(run(2).status, 1)
})

test('subagents get the check scripts from a hook', () => {
  const { state, hooks } = flags(['npm test', "echo it's"], { state: path.join(temp(), "it's here") })
  const output = JSON.parse(execFileSync('bash', ['-c', hooks.SubagentStart[0].hooks[0].command], { encoding: 'utf8' })).hookSpecificOutput
  assert.equal(output.hookEventName, 'SubagentStart')
  assert.ok(output.additionalContext.includes('check-1.sh') && output.additionalContext.includes("→ echo it's"))
  assert.ok(fs.existsSync(`${state}/checks/subagent.json`))
})

test('ralph keeps the subagent hook next to its own Stop hook', () => {
  const ralph = fs.readFileSync(path.join(plugin, 'skills/ralph/scripts/ralph.js'), 'utf8')
  assert.ok(ralph.includes('hooks: { ...settings.hooks, ...hooks }'))
})

test('slow checks get a script too, and the session is told not to run them in full', () => {
  const { state, prompt, sandbox } = flags(['npm test', '--pr', 'npm run e2e'])
  assert.equal(sandbox.excludedCommands.length, 2)
  assert.match(prompt, /check-1\.sh → npm test$/m)
  assert.match(prompt, /check-2\.sh → npm run e2e \(sekin/)
  assert.ok(!fs.existsSync(`${state}/checks/check-3.sh`))
})

const gate = source.match(/^CHECKED_TREE=""\n[\s\S]*?^\}/m)[0]
test('slow checks run only for the phase, quick ones are not repeated on the same files', () => {
  const run = (script) => execFileSync('bash', ['-c', `
    git init -q; git config user.email a@b; git config user.name a; echo 1 > f; git add f; git commit -qm a
    say() { :; }; limited() { shift; "$@"; }
    STATE=${temp()} TRY=0 FAILURE="" SETUP="" SHA=$(git rev-parse HEAD)
    CHECKS=("echo quick >> $STATE/ran") PR_CHECKS=("echo slow >> $STATE/ran")
    ${gate}
    ${script}
    tr '\\n' ' ' < $STATE/ran`], { cwd: temp(), encoding: 'utf8' }).trim()
  assert.equal(run('gate_checks; gate_checks pr'), 'quick slow')
  const changed = 'echo 2 > f; git commit -qam b; SHA=$(git rev-parse HEAD)'
  assert.equal(run(`gate_checks; ${changed}; gate_checks pr`), 'quick quick slow')
  assert.equal(run(`CHECKS=(false); gate_checks; CHECKS=("echo quick >> $STATE/ran"); gate_checks pr`), 'quick slow')
})

test('--probe leaves a mark and does not run the check', () => {
  const { state } = flags(['echo ran'])
  assert.equal(execFileSync('bash', [`${state}/checks/check-1.sh`, '--probe'], { encoding: 'utf8' }), '')
  assert.ok(fs.existsSync(`${state}/checks/check-1.sh.ok`))
  flags(['echo ran'], { state })
  assert.ok(!fs.existsSync(`${state}/checks/check-1.sh.ok`), 'an old mark must not count')
})

test('--no-sandbox turns the sandbox off for the sessions', () => {
  const { sandbox, permissions } = flags(['npm test'], { noSandbox: 1 })
  assert.equal(sandbox.enabled, false)
  assert.equal(permissions.allow.length, 1)
})

const use = (id, command) => ({ type: 'assistant', message: { content: [{ type: 'tool_use', id, name: 'Bash', input: { command } }] } })
const reply = (id, content, is_error = true) => ({ type: 'user', message: { content: [{ type: 'tool_result', tool_use_id: id, content, is_error }] } })
const REFUSED = 'Permission for this action was denied by the Claude Code auto mode classifier. Reason: x'
const writeLog = (events) => {
  const log = path.join(temp(), 'log.jsonl')
  fs.writeFileSync(log, events.map((e) => JSON.stringify(e)).join('\n'))
  return log
}

test('finds the check scripts that a session was not allowed to run', () => {
  const { state } = flags(['npm test', 'npm run lint'])
  const [one, two] = [1, 2].map((n) => `bash ${state}/checks/check-${n}.sh`)
  const denied = (...events) => execFileSync('node', [helper, 'denied', writeLog(events), `${state}/checks`], { encoding: 'utf8' }).split('\n').filter(Boolean)
  assert.deepEqual(denied(use('a', `${one} --filter x`), reply('a', REFUSED)), [one])
  assert.deepEqual(denied(use('a', two), reply('a', 'no'), { type: 'result', permission_denials: [{ tool_use_id: 'a' }] }), [two])
  assert.deepEqual(denied(use('a', one), reply('a', 'Exit code 1\n1 test failed')), [], 'a red check is not a refusal')
  assert.deepEqual(denied(use('a', one), reply('a', REFUSED), use('b', one), reply('b', 'ok', false)), [], 'it ran later')
  assert.deepEqual(denied(use('a', `cd web && ${one}`), reply('a', REFUSED)), [])
  // Every phase ends with a commit and a push
  const ask = "Claude requested permissions to use Bash, but you haven't granted it yet."
  const result = { type: 'result', permission_denials: [{ tool_use_id: 'a' }] }
  assert.deepEqual(denied(use('a', 'git commit --author="A <a@b>" -m "feat: x"'), reply('a', ask), result), ['git commit'])
  assert.deepEqual(denied(use('a', 'git add f && git push -u origin HEAD'), reply('a', REFUSED)), ['git push'])
  assert.deepEqual(denied(use('a', 'git commit -m x'), reply('a', REFUSED), use('b', 'git commit -m x'), reply('b', 'ok', false)), [])
  assert.deepEqual(denied(use('a', 'git push --force'), reply('a', REFUSED)), [], 'refused on purpose')
})

test('finds the rules that stop a commit or a push', () => {
  const rules = (permissions) => execFileSync('node', [helper, 'git_rules', '-'], { input: permissions ? JSON.stringify({ permissions }) : '', encoding: 'utf8' }).split('\n').filter(Boolean)
  assert.deepEqual(rules({ allow: ['Bash(git *)'], deny: ['Bash(git push *)', 'Read(.env*)'], ask: ['Bash(git commit *)'] }), ['deny: Bash(git push *)', 'ask: Bash(git commit *)'])
  assert.deepEqual(rules({ ask: ['Bash(git commit:*)', 'Bash(git *)'] }).length, 2)
  assert.deepEqual(rules({ allow: ['Bash(git *)'], deny: ['Bash(git push --force *)', 'Bash(sudo *)', 'Edit'], ask: ['Read(.env*)'] }), [])
  assert.deepEqual(rules(), [], 'no settings file')
})

test('the profile keeps the project settings, except the rules that stop a commit or a push', () => {
  const project = { enabledPlugins: { a: true }, permissions: { deny: ['Bash(git push *)', 'Bash(npm publish *)'], ask: ['Bash(git commit *)', 'Read(.env*)'] } }
  const session = JSON.stringify({ permissions: { allow: ['Bash(x)'], deny: ['Edit(y)'] }, sandbox: { enabled: false, excludedCommands: ['x'] } })
  const run = (input) => execFileSync('node', [helper, 'profile', session, 'shop', 'main', 'afk/shop'], { input, encoding: 'utf8' }).trim().split('\n')
  const [json, ...left] = run(JSON.stringify(project))
  const { permissions, sandbox, enabledPlugins } = JSON.parse(json)
  assert.deepEqual(left, ['deny: Bash(git push *)', 'ask: Bash(git commit *)'])
  assert.deepEqual(permissions.ask, ['Read(.env*)'])
  for (const rule of ['Bash(npm publish *)', 'Edit(y)', 'Bash(gh pr merge *)', 'Bash(git push * main)', 'Bash(git push *:afk/shop)']) assert.ok(permissions.deny.includes(rule), rule)
  for (const rule of ['Bash(x)', 'Bash(git commit *)', 'Bash(git push -u origin HEAD)', 'Bash(git push origin feat/shop-*)']) assert.ok(permissions.allow.includes(rule), rule)
  assert.ok(!permissions.allow.includes('Bash(git push *)'))
  assert.equal(sandbox.enabled, false)
  assert.ok(sandbox.excludedCommands.includes('x') && sandbox.excludedCommands.includes('gh *'))
  assert.deepEqual(enabledPlugins, { a: true })
  assert.equal(run('').length, 1, 'a project without settings')
})

test('the project settings are hidden in the worktree, but stay in git on every branch', () => {
  const out = shell(`
    g() { git -c user.email=a@b -c user.name=a "$@"; }
    git init -q -b main r; cd r; mkdir .claude; echo '{}' > .claude/settings.json; echo r > CLAUDE.md; git add .; g commit -qm a
    git switch -q -c other; echo '{"a":1}' > .claude/settings.json; g commit -qam b; git switch -q main
    TREE=$PWD/../w; git worktree add -q --detach "$TREE"; cd "$TREE"
    ${fn('hide_settings')}
    hide_settings; hide_settings; git switch -q other
    # What the sandbox does while a command runs
    : > .claude/settings.json; echo 1 > f; git add f; g commit -qm c; rm .claude/settings.json
    echo "status[$(git status --porcelain)] files[$(ls -A .claude CLAUDE.md | tr '\\n' ' ')] head[$(git show HEAD:.claude/settings.json)]"
    echo "source[$(cat ../r/.claude/settings.json)$(git -C ../r status --porcelain)]"`).stdout
  assert.match(out, /status\[\]/)
  assert.match(out, /head\[\{"a":1\}\]/)
  assert.match(out, /source\[\{\}\]/)
  assert.doesNotMatch(out, /DIE|files\[[^\]]*settings/)
})

const fn = (name) => source.match(new RegExp(`^${name}\\(\\) \\{[\\s\\S]*?^\\}`, 'm'))[0]
const shell = (script, env = {}) => spawnSync('bash', ['-c', `helper() { node "$HELPER" "$@"; }; say() { echo "$*"; }; die() { echo "DIE $*"; exit 1; }\n${script}`],
  { cwd: temp(), env: { ...process.env, HELPER: helper, ...env }, encoding: 'utf8' })

test('a refused check stops the loop, any other block only fails the phase', () => {
  const { state } = flags(['npm test'])
  const run = (command) => shell(`
    git() { :; }; restore() { :; }; plan_phases() { printf '1\\t1\\t0\\t-\\tA\\n'; }; tasks_left() { echo 1; }
    set_aside() { echo "SAVED $1"; }
    session() { S_STATE=ok S_STATUS=blocked S_REASON=why S_LOG=$SESSION_LOG; }
    FIXES=1 NAME=x PLAN=p BASE=b MODEL=m MCP="" WORK_FLAGS=()
    ${fn('run_phase')}
    run_phase 1 A; echo "code $? $PHASE_ERROR"`, { STATE: state, SESSION_LOG: writeLog([use('a', command), reply('a', REFUSED)]) }).stdout
  assert.match(run(`bash ${state}/checks/check-1.sh`), /SAVED 1\nDIE .*ruxsat berilmadi.*check-1\.sh/)
  assert.match(run('git commit -m x'), /SAVED 1\nDIE .*ruxsat berilmadi.*git commit/)
  const other = run('npm publish')
  assert.match(other, /code 1 .*why/)
  assert.doesNotMatch(other, /DIE|SAVED/)
})

test('--try needs the rule for the checks to work on its own', () => {
  const { state } = flags(['npm test', 'npm run lint'])
  const run = (works) => shell(`
    session() { S_STATE=ok S_REASON="" S_LOG=log; [ ${works} = 0 ] || touch "$STATE"/checks/check-{1,2}.sh.ok; }
    DONE_SCHEMA=s MODEL=m WORK_FLAGS=()
    touch "$STATE"/checks/check-1.sh.ok
    ${fn('try_permissions')}
    try_permissions; echo passed`, { STATE: state }).stdout
  assert.match(run(1), /passed/)
  assert.match(run(0), /DIE .*check-1.*\(dontAsk\)/, 'old marks must not count')
})

test('the rehearsal believes git and GitHub, not Claude, and cleans up either way', () => {
  const { state } = flags(['npm test'])
  const run = (session) => shell(`
    git init -q --bare o.git; git init -q -b main r; cd r; git config user.email a@b; git config user.name a; git remote add origin ../o.git
    git commit -q --allow-empty -m a; git push -q origin main; git fetch -q; git switch -q --detach origin/main
    gh() { case "$2" in list) cat ../pr 2> /dev/null ;; close) echo "closed $3" >> ../closed; : > ../pr ;; esac; }
    session() { S_STATE=ok S_STATUS=done S_REASON=fine S_LOG=/dev/null; touch "$STATE"/checks/check-1.sh.ok; echo x > afk-sinov.md; ${session}; }
    NAME=x START=origin/main TREE=$PWD DONE_SCHEMA=s MODEL=m WORK_FLAGS=() REHEARSAL="" REHEARSAL_BRANCH=feat/x-sinov
    ${fn('rehearsal_clean')}
    ${fn('rehearse')}
    (rehearse) | grep -v '^Repetitsiya:'
    echo "left[$(git status --porcelain)$(git branch --list 'feat/*')$(git ls-remote --heads origin 'feat/*')] $(cat ../closed 2> /dev/null)"`, { STATE: state }).stdout
  const commit = 'git add .; git commit -qm x'
  const push = 'git push -q origin HEAD'
  const good = run(`${commit}; ${push}; echo 7 > ../pr`)
  assert.match(good, /✓ Repetitsiya o'tdi[\s\S]*left\[\] closed 7/)
  const noPush = run(commit)
  assert.match(noPush, /DIE .*\(push; PR; \)[\s\S]*left\[\]/)
  assert.match(run(':'), /DIE .*commit; push; PR; toza[\s\S]*left\[\]/)
})

test('the rehearsal and the plan check run again only when something changed', () => {
  const run = (script) => shell(`
    git init -q; printf -- '- [ ] a\\n' > plan; git add .; git -c user.email=a@b -c user.name=a commit -qm a
    claude() { echo 1; }; try_permissions() { :; }; rehearse() { echo rehearse; }; check_plan() { echo plan; return \${BAD:-0}; }
    START=HEAD PLAN=plan SETUP="" MODEL=m SELF=plan USER_SETTINGS=none CHECKS=(a) PR_CHECKS=() WORK_FLAGS=(x) TRY=0 ACCEPT_PLAN=0
    SELF=/dev/null
    ${fn('rehearsal_key')}
    ${source.match(/^plan_key\(\) .*$/m)[0]}
    ${source.match(/^passed\(\) .*$/m)[0]}
    ${fn('ready')}
    ${script}`, { STATE: temp() }).stdout.trim().split('\n')
  assert.deepEqual(run('ready; ready'), ['rehearse', 'plan'])
  assert.deepEqual(run("ready; sed -i 's/\\[ /[x/;s/\\[x\\]*\\]/[x]/' plan; git -c user.email=a@b -c user.name=a commit -qam b; ready"), ['rehearse', 'plan'], 'a ticked task')
  assert.deepEqual(run('ready; WORK_FLAGS=(y); ready'), ['rehearse', 'plan', 'rehearse'])
  assert.match(run('BAD=1; ready').join(' '), /^rehearse plan DIE .*--accept-plan/)
  assert.doesNotMatch(run('BAD=1 ACCEPT_PLAN=1; ready; ready').join(' '), /DIE|plan\b(?!\))/)
})

test('the flags are set after the function and before the first session', () => {
  const defined = source.search(/^work_flags\(\) \{/m)
  const called = source.search(/^work_flags$/m)
  const used = source.indexOf('"${WORK_FLAGS[@]}"')
  assert.ok(defined >= 0 && defined < called && called < used)
  for (const name of ['PLUGIN_ROOT', 'STATE', 'TREE']) assert.ok(source.search(new RegExp(`^${name}=`, 'm')) < called)
})

test('the printed cleanup command removes the worktree, but not unfinished work', () => {
  const root = path.join(temp(), "my app's")
  const tree = `${root}-afk-x`
  const git = (...args) => execFileSync('git', ['-C', root, '-c', 'user.email=a@b', '-c', 'user.name=a', ...args], { stdio: 'pipe' })
  fs.mkdirSync(root)
  git('init', '-q')
  git('commit', '-q', '--allow-empty', '-m', 'a')
  git('worktree', 'add', '-q', '--detach', tree)
  const command = shell(`${fn('cleanup_hint')}\ncleanup_hint`, { ROOT: root, TREE: tree }).stdout.match(/uchun: (.*)/)[1]
  assert.ok(fs.existsSync(tree), 'the hint itself deletes nothing')
  fs.writeFileSync(`${tree}/new.txt`, '')
  assert.notEqual(shell(command).status, 0)
  assert.ok(fs.existsSync(tree))
  fs.rmSync(`${tree}/new.txt`)
  assert.equal(shell(command).status, 0)
  assert.ok(!fs.existsSync(tree))
})
