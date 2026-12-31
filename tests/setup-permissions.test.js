const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

const script = path.join(__dirname, '../plugins/common/skills/setup-permissions/scripts/permissions.js')
function setup(content) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'permissions-'))
  const file = path.join(dir, 'settings.json')
  if (content !== undefined) fs.writeFileSync(file, content)
  const run = (...args) => spawnSync('node', [script, '--file', file, ...args], { encoding: 'utf8' })
  return { dir, file, run, read: () => JSON.parse(fs.readFileSync(file, 'utf8')) }
}

test('changes nothing without --apply', () => {
  const s = setup('{"model":"opus"}')
  assert.match(s.run().stdout, /Hali yozilmadi/)
  assert.deepEqual(fs.readdirSync(s.dir), ['settings.json'])
  assert.deepEqual(s.read(), { model: 'opus' })
})

test('keeps existing settings and writes a backup', () => {
  const before = { model: 'opus', permissions: { defaultMode: 'auto', deny: ['Read(x)'] }, sandbox: { excludedCommands: ['make *'] } }
  const s = setup(JSON.stringify(before))
  assert.equal(s.run('--apply').status, 0)
  const after = s.read()
  assert.equal(after.model, 'opus')
  assert.equal(after.permissions.defaultMode, 'auto')
  assert.ok(after.permissions.deny.includes('Read(x)') && after.permissions.deny.includes('Bash(sudo *)'))
  assert.ok(after.sandbox.excludedCommands.includes('make *'))
  assert.equal(after.sandbox.enabled, true)
  assert.equal(after.permissions.blockReadsOutsideWorkingDirectories, true)
  const backup = fs.readdirSync(s.dir).find((f) => f.includes('backup'))
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(s.dir, backup), 'utf8')), before)
})

test('a second run has nothing to do', () => {
  const s = setup()
  s.run('--apply')
  assert.match(s.run('--apply').stdout, /hammasi sozlangan/)
  assert.equal(fs.readdirSync(s.dir).length, 1)
})

test('--strict closes the way out of the sandbox', () => {
  const s = setup('{}')
  s.run('--apply', '--strict')
  assert.equal(s.read().sandbox.allowUnsandboxedCommands, false)
})

test('leaves a broken file alone', () => {
  const s = setup('{ broken')
  assert.equal(s.run('--apply').status, 2)
  assert.equal(fs.readFileSync(s.file, 'utf8'), '{ broken')
})
