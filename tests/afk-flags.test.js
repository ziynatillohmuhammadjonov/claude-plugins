const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const plugin = path.join(__dirname, '../plugins/common')
const source = fs.readFileSync(path.join(plugin, 'skills/afk/scripts/afk.sh'), 'utf8')
const body = source.match(/^work_flags\(\) \{[\s\S]*?^\}/m)[0]

function flags(...checks) {
  const out = execFileSync('bash', ['-c', `${body}\nCHECKS=("$@"); work_flags; printf '%s\\0' "\${WORK_FLAGS[@]}"`, 'bash', ...checks],
    { env: { ...process.env, PLUGIN_ROOT: plugin }, encoding: 'utf8' }).split('\0')
  return { prompt: out[1], excluded: JSON.parse(out[3]).sandbox.excludedCommands }
}

test('only the exact docker run check leaves the sandbox', () => {
  const docker = 'docker run --rm -v "$PWD":/app image php artisan test'
  const { prompt, excluded } = flags(docker, 'npm test', 'docker run x && rm -rf y')
  assert.deepEqual(excluded, [`${docker} *`])
  assert.ok(prompt.includes(`- ${docker}\n`) && prompt.includes('- npm test'))
  assert.match(prompt, /Sandbox yoqilgan/)
})

test('no docker checks, nothing extra', () => assert.deepEqual(flags('npm test').excluded, []))

test('the flags are set after the function and before the first session', () => {
  const defined = source.search(/^work_flags\(\) \{/m)
  const called = source.search(/^work_flags$/m)
  const used = source.indexOf('"${WORK_FLAGS[@]}"')
  assert.ok(defined >= 0 && defined < called && called < used)
  assert.ok(source.search(/^PLUGIN_ROOT=/m) < called)
})
