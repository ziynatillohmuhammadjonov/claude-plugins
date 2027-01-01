const test = require('node:test')
const assert = require('node:assert')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { spawnSync } = require('child_process')

const plugin = path.join(__dirname, '../plugins/server')
const { redact } = require('../plugins/server/lib/target.js')

// Runs a server with fake docker and ssh programs that print their arguments, one per line
function session(server, messages, config, files = {}, docker = 'printf "%s\\n" "$@"') {
  const dir = fs.realpathSync(fs.mkdtempSync(path.join(os.tmpdir(), 'mcp-')))
  const write = (name, text, mode) => {
    fs.mkdirSync(path.dirname(path.join(dir, name)), { recursive: true })
    fs.writeFileSync(path.join(dir, name), text, { mode })
  }
  write('bin/docker', `#!/bin/sh\n${docker}\n`, 0o755)
  write('bin/ssh', '#!/bin/sh\nprintf "%s\\n" "$@"\n', 0o755)
  if (config) write('.claude/server.json', JSON.stringify({ targets: config }))
  for (const [name, text] of Object.entries(files)) write(name, text)
  const result = spawnSync(process.execPath, [server], {
    input: messages.map((m) => (typeof m === 'string' ? m : JSON.stringify({ jsonrpc: '2.0', ...m }))).join('\n'),
    encoding: 'utf8', env: { ...process.env, PATH: `${dir}/bin:${process.env.PATH}`, CLAUDE_PROJECT_DIR: dir },
  })
  fs.rmSync(dir, { recursive: true })
  return result.stdout.trim().split('\n').filter(Boolean).map((l) => JSON.parse(l))
}
const servers = { info: `${plugin}/servers/info.js`, db: `${plugin}/servers/db.js` }
function call(server, name, args, config, files, docker) {
  const [{ result }] = session(servers[server], [{ id: 1, method: 'tools/call', params: { name, arguments: args } }], config, files, docker)
  return { error: result.isError, text: result.content[0].text }
}

test('starts with initialize for older clients', () => {
  const replies = session(servers.info, [
    { id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {} } },
    { method: 'notifications/initialized' },
    { id: 2, method: 'tools/list' },
  ])
  assert.equal(replies.length, 2)
  assert.equal(replies[0].result.protocolVersion, '2025-06-18')
  assert.deepEqual(replies[1].result.tools.map((t) => t.name), ['targets', 'status', 'logs', 'health'])
  assert.ok(replies[1].result.tools.every((t) => t.annotations.readOnlyHint))
})

test('answers stateless clients', () => {
  const _meta = (v) => ({ _meta: { 'io.modelcontextprotocol/protocolVersion': v, 'io.modelcontextprotocol/clientCapabilities': {} } })
  const replies = session(servers.info, [
    { id: 'a', method: 'server/discover', params: _meta('2026-07-28') },
    { id: 'b', method: 'tools/list', params: _meta('2099-01-01') },
  ])
  const by = (id) => replies.find((r) => r.id === id)
  assert.deepEqual(by('a').result.supportedVersions, ['2026-07-28'])
  assert.equal(by('a').result.resultType, 'complete')
  assert.equal(by('b').error.code, -32022)
})

test('reports protocol errors and keeps going', () => {
  const replies = session(servers.info, ['{ broken', { id: 1, method: 'nope' }, { id: 2, method: 'tools/call', params: { name: 'toString' } }, { id: 3, method: 'ping' }])
  assert.deepEqual(replies.map((r) => r.error?.code).sort(), [-32601, -32602, -32700, undefined].sort())
})

test('bad arguments come back as a readable result', () => {
  assert.match(call('info', 'logs', {}, { a: {} }).text, /"source" is required/)
  assert.match(call('info', 'logs', { source: 'x', lines: 9999 }, { a: {} }).text, /from 1 to 500/)
  assert.match(call('info', 'targets', {}).text, /setup-server/)
  assert.match(call('info', 'status', { target: 'b' }, { a: {} }).text, /Available: a/)
})

test('reads container logs and hides secrets', () => {
  const r = call('info', 'logs', { source: 'app' }, { a: { containers: ['app'] } }, {}, 'echo "$@"; echo "DB_PASSWORD=hunter2" >&2')
  assert.match(r.text, /logs --timestamps --tail 100 app/)
  assert.match(r.text, /DB_PASSWORD=\[hidden\]/)
})

test('reads and filters a log file', () => {
  const r = call('info', 'logs', { source: 'l', contains: 'ERROR' }, { a: { logs: { l: 'x.log' } } }, { 'x.log': 'ok\nerror 1\nfine\nError 2\n' })
  assert.equal(r.text, 'error 1\nError 2')
})

test('does not open other files or take options from the config', () => {
  for (const file of ['.env', '../x.log', '/etc/passwd', 'app:/etc/shadow', 'app:x.log', '-v /:/x:/a.log']) {
    assert.ok(call('info', 'logs', { source: 'l' }, { a: { logs: { l: file } } }, { '.env': 'KEY=1' }).error, file)
  }
  assert.ok(call('info', 'status', {}, { a: { containers: ['--privileged'] } }).error)
  assert.ok(call('info', 'status', {}, { a: { ssh: '-oProxyCommand=x' } }).error)
})

test('quotes the command for SSH', () => {
  const sql = "SELECT 'a b' -- $(id)"
  const config = { a: { ssh: 'u@host', database: { user: 'ro', name: 'shop' } } }
  // The fake ssh does not answer "f", so the privilege check refuses before the query
  assert.match(call('db', 'query', { sql }, config).text, /Refused/)
  const r = call('info', 'logs', { source: 'l' }, { a: { ssh: 'u@host', logs: { l: "/var/log/it's.log" } } })
  assert.match(r.text, /--\nu@host\n'tail' '-n' '100' '--' '\/var\/log\/it'\\''s\.log'/)
})

test('the database takes one reading statement from an ordinary role', () => {
  const config = { a: { database: { container: 'pg', user: 'ro', name: 'shop' } } }
  const docker = 'case "$*" in *rolsuper*) echo f;; *) printf "%s\\n" "$@";; esac'
  const query = (sql) => call('db', 'query', { sql }, config, {}, docker)
  assert.match(query('select 1;').text, /default_transaction_read_only=on[\s\S]*\nselect 1$/)
  for (const sql of ['DELETE FROM a', 'select 1; delete from a', '\\! id', 'copy a to program \'id\'', 'do $$ begin end $$']) assert.ok(query(sql).error, sql)
  assert.ok(call('db', 'describe', { table: 'a; drop' }, config, {}, docker).error)
  assert.match(call('db', 'query', { sql: 'select 1' }, config, {}, 'echo t').text, /Refused/)
})

test('redact keeps ordinary text', () => {
  assert.equal(redact('user 5 logged in, tokens used: 12'), 'user 5 logged in, tokens used: 12')
  assert.equal(redact('Authorization: Bearer abcdefghijk'), 'Authorization: Bearer [hidden]')
  assert.equal(redact('postgres://u:pw@db/x'), 'postgres://u:[hidden]@db/x')
  assert.equal(redact('{"api_key":"abc","id":1}'), '{"api_key":[hidden],"id":1}')
})

test('the template works after copying', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'new-mcp-'))
  fs.copyFileSync(`${plugin}/lib/mcp.js`, `${dir}/mcp.js`)
  fs.copyFileSync(`${plugin}/skills/new-mcp/templates/server.js`, `${dir}/server.js`)
  const replies = session(`${dir}/server.js`, [{ id: 1, method: 'tools/call', params: { name: 'version', arguments: {} } }], null, { 'package.json': '{"version":"2.1.0"}' })
  fs.rmSync(dir, { recursive: true })
  assert.equal(replies[0].result.content[0].text, '2.1.0')
})
