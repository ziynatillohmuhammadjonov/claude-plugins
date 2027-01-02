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
  assert.deepEqual(denied(use('a', `cd web && ${one}`), reply('a', REFUSED), use('b', 'git push'), reply('b', REFUSED)), [])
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
  const other = run('npm publish')
  assert.match(other, /code 1 .*why/)
  assert.doesNotMatch(other, /DIE|SAVED/)
})

test('--try needs the rule to work on its own, then tries the mode of the loop', () => {
  const { state } = flags(['npm test', 'npm run lint'])
  const run = (works) => shell(`
    session() { echo "session $*" | head -n 1; S_STATE=ok S_REASON=""; S_LOG=log; case " ${works} " in *" \${1#sinov-} "*) touch "$STATE"/checks/check-{1,2}.sh.ok ;; esac; }
    DONE_SCHEMA=s MODEL=m WORK_FLAGS=()
    ${fn('try_permissions')}
    try_permissions; echo passed`, { STATE: state }).stdout
  assert.match(run('dontAsk auto'), /session sinov-dontAsk[\s\S]*session sinov-auto[\s\S]*passed/)
  assert.match(run('auto'), /DIE .*\(dontAsk\)/)
  assert.match(run('dontAsk'), /DIE .*\(auto\)/, 'marks of the first session must not count')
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
