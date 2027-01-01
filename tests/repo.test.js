// Checks that `claude plugin validate` does not make: links, skill names, versions
const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const path = require('path')
const { execFileSync } = require('child_process')

const root = path.join(__dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')
const market = JSON.parse(read('.claude-plugin/marketplace.json'))
const manifest = (name) => `plugins/${name}/.claude-plugin/plugin.json`
const names = fs.readdirSync(path.join(root, 'plugins')).filter((n) => fs.existsSync(path.join(root, manifest(n))))

test('every plugin is in the marketplace with the same version', () => {
  assert.deepEqual(market.plugins.map((p) => p.name).sort(), names.sort())
  for (const p of market.plugins) assert.equal(p.version, JSON.parse(read(manifest(p.name))).version, p.name)
})

for (const plugin of names) {
  for (const skill of fs.readdirSync(path.join(root, 'plugins', plugin, 'skills'))) {
    test(`${plugin}:${skill}`, () => {
      const dir = `plugins/${plugin}/skills/${skill}`
      const text = read(`${dir}/SKILL.md`)
      assert.equal(text.match(/^---\nname: (.+)$/m)?.[1], skill)
      const links = [...text.matchAll(/\]\((?!https?:|#)([^)#\s]+)[^)]*\)/g), ...text.matchAll(/\$\{CLAUDE_SKILL_DIR\}\/([\w./-]+)/g)]
      for (const [, link] of links) assert.ok(fs.existsSync(path.join(root, dir, link)), `not found: ${link}`)
      if (text.includes('disable-model-invocation')) return
      // Claude Code cuts longer descriptions in the skill list
      assert.ok(text.match(/^description: (.+)$/m)[1].length <= 1536, 'description is too long')
    })
  }
}

for (const plugin of names) {
  const dir = path.join(root, 'plugins', plugin, 'agents')
  for (const file of fs.existsSync(dir) ? fs.readdirSync(dir) : []) {
    test(`${plugin}: agent ${file}`, () => {
      const head = fs.readFileSync(path.join(dir, file), 'utf8').match(/^---\n([\s\S]*?)\n---/)[1]
      assert.equal(head.match(/^name: (.+)$/m)?.[1], path.basename(file, '.md'))
      assert.match(head, /^description: .+$/m)
      // Claude Code ignores these in plugin agents
      assert.doesNotMatch(head, /^(hooks|mcpServers|permissionMode|initialPrompt):/m)
    })
  }
}

// Installed copies update only when the version changes
const base = process.env.BASE_REF
test('changed plugins have a new version', { skip: base ? false : 'BASE_REF is not set' }, () => {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  const from = git('merge-base', base, 'HEAD').trim()
  for (const plugin of names) {
    if (!git('diff', '--name-only', from, 'HEAD', '--', `plugins/${plugin}`).trim()) continue
    let before
    try { before = JSON.parse(git('show', `${from}:${manifest(plugin)}`)).version } catch { continue } // new plugin
    assert.notEqual(JSON.parse(read(manifest(plugin))).version, before, `${plugin}: raise the version in plugin.json and marketplace.json`)
  }
})
