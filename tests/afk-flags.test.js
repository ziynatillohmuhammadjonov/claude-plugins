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
  return { state, tree, prompt: out[1], sandbox: JSON.parse(out[3]).sandbox }
}

test('only the check scripts leave the sandbox', () => {
  const docker = 'docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/app image php artisan test'
  const { state, prompt, sandbox } = flags([docker, 'cd web && npm test'])
  const scripts = [1, 2].map((n) => `bash ${state}/checks/check-${n}.sh`)
  assert.deepEqual(sandbox, { excludedCommands: scripts.map((s) => `${s} *`) })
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

test('--probe leaves a mark and does not run the check', () => {
  const { state } = flags(['echo ran'])
  assert.equal(execFileSync('bash', [`${state}/checks/check-1.sh`, '--probe'], { encoding: 'utf8' }), '')
  assert.ok(fs.existsSync(`${state}/checks/check-1.sh.ok`))
  flags(['echo ran'], { state })
  assert.ok(!fs.existsSync(`${state}/checks/check-1.sh.ok`), 'an old mark must not count')
})

test('--no-sandbox turns the sandbox off for the sessions', () => {
  assert.equal(flags(['npm test'], { noSandbox: 1 }).sandbox.enabled, false)
})

test('finds out whether the sandbox is on', () => {
  const dir = temp()
  const status = () => spawnSync('node', [helper, 'sandboxed'], { cwd: dir, env: { ...process.env, CLAUDE_CONFIG_DIR: dir } }).status
  assert.equal(status(), 1)
  fs.writeFileSync(path.join(dir, 'settings.json'), '{"sandbox":{"enabled":true}}')
  assert.equal(status(), 0)
})

test('the flags are set after the function and before the first session', () => {
  const defined = source.search(/^work_flags\(\) \{/m)
  const called = source.search(/^work_flags$/m)
  const used = source.indexOf('"${WORK_FLAGS[@]}"')
  assert.ok(defined >= 0 && defined < called && called < used)
  for (const name of ['PLUGIN_ROOT', 'STATE', 'TREE']) assert.ok(source.search(new RegExp(`^${name}=`, 'm')) < called)
})
