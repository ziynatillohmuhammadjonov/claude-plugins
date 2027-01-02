const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

const script = path.join(__dirname, '../plugins/common/bin/notify-question.sh')

// Runs the hook with fake notify-send and players that write down their arguments
function run(t, input, { sound, failing = [] } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'notify-'))
  t.after(() => fs.rmSync(dir, { recursive: true }))
  const log = path.join(dir, 'log')
  fs.writeFileSync(log, '')
  for (const name of ['notify-send', 'paplay', 'pw-play', 'ffplay']) {
    fs.writeFileSync(path.join(dir, name), `#!/bin/sh\necho "${name} $*" >> "${log}"\nexit ${failing.includes(name) ? 1 : 0}\n`, { mode: 0o755 })
  }
  const file = path.join(dir, 'my sound.oga')
  fs.writeFileSync(file, '')
  const env = { ...process.env, PATH: `${dir}:${process.env.PATH}`, CLAUDE_NOTIFY_SOUND: sound ?? file }
  const res = spawnSync('bash', [script], { input, env, encoding: 'utf8' })
  assert.equal(res.status, 0, res.stderr)
  assert.deepEqual(JSON.parse(res.stdout), { suppressOutput: true })
  return { calls: fs.readFileSync(log, 'utf8').trim().split('\n'), file }
}

test('a permission request is critical and has a sound', (t) => {
  const { calls, file } = run(t, JSON.stringify({ message: 'Claude needs your permission', notification_type: 'permission_prompt' }))
  assert.equal(calls.length, 2)
  assert.match(calls[0], /^notify-send .*-u critical .*Claude needs your permission$/)
  assert.equal(calls[1], `paplay ${file}`)
})

test('an idle prompt is normal and has a sound', (t) => {
  const { calls } = run(t, JSON.stringify({ message: 'Waiting', notification_type: 'idle_prompt' }))
  assert.match(calls[0], /-u normal /)
  assert.match(calls[1], /^paplay /)
})

test('broken input still notifies', (t) => {
  assert.match(run(t, 'not json').calls[0], /Claude is waiting for your input$/)
})

test('the sound plays when notify-send fails, and the next player is tried', (t) => {
  const { calls } = run(t, '{}', { failing: ['notify-send', 'paplay'] })
  assert.deepEqual(calls.map((c) => c.split(' ')[0]), ['notify-send', 'paplay', 'pw-play'])
})

test('CLAUDE_NOTIFY_SOUND=off is silent', (t) => {
  assert.equal(run(t, '{}', { sound: 'off' }).calls.length, 1)
})
