// A small MCP server over stdio, without dependencies.
// Speaks 2026-07-28 (stateless, server/discover) and the older versions that start with initialize.
// Spec: https://modelcontextprotocol.io/specification/latest
const readline = require('readline')

const MODERN = '2026-07-28'
const LEGACY = ['2025-11-25', '2025-06-18', '2025-03-26', '2024-11-05']
const MAX_OUTPUT = 20000 // characters; Claude Code warns above 10,000 tokens

class RpcError extends Error {
  constructor(code, message, data) { super(message); Object.assign(this, { code, data }) }
}

// Checks arguments against the simple schemas that tools use: type, enum, minimum, maximum, required
function invalid(schema, args) {
  const known = schema.properties || {}
  for (const name of schema.required || []) if (args[name] === undefined) return `"${name}" is required`
  for (const [name, value] of Object.entries(args)) {
    const rule = Object.hasOwn(known, name) ? known[name] : null
    if (!rule) return `unknown argument "${name}"`
    const ok = rule.type === 'integer' ? Number.isInteger(value) : typeof value === rule.type
    if (rule.type && !ok) return `"${name}" must be ${rule.type}`
    if (rule.enum && !rule.enum.includes(value)) return `"${name}" must be one of: ${rule.enum.join(', ')}`
    if (value < rule.minimum || value > rule.maximum) return `"${name}" must be from ${rule.minimum} to ${rule.maximum}`
  }
  return null
}

function cut(text, keep) {
  if (text.length <= MAX_OUTPUT) return text
  return keep === 'end' ? `[start cut]\n${text.slice(-MAX_OUTPUT)}` : `${text.slice(0, MAX_OUTPUT)}\n[rest cut: narrow the request]`
}

// tools: { name: { description, input, readOnly, keep, run(args) } }
//   input: JSON schema properties plus "required"; run returns text or a value to show as JSON
function serve({ name, version, instructions, tools }) {
  const serverInfo = { name, version }
  const capabilities = { tools: {} }
  const schema = ({ input = {} }) => {
    const { required, ...properties } = input
    return { type: 'object', properties, ...(required ? { required } : {}), additionalProperties: false }
  }
  const list = Object.entries(tools).map(([tool, t]) => ({
    name: tool, description: t.description, inputSchema: schema(t), annotations: { readOnlyHint: t.readOnly === true },
  }))

  async function call({ name: tool, arguments: args = {} }) {
    if (!Object.hasOwn(tools, tool ?? '')) throw new RpcError(-32602, `Unknown tool: ${tool}`)
    const t = tools[tool]
    // Bad arguments and failures are results, so that Claude can read them and try again
    try {
      const problem = invalid(schema(t), args)
      if (problem) throw new Error(problem)
      const value = await t.run(args)
      return { content: [{ type: 'text', text: cut(typeof value === 'string' ? value : JSON.stringify(value, null, 2), t.keep) }], isError: false }
    } catch (error) {
      return { content: [{ type: 'text', text: cut(error.message) }], isError: true }
    }
  }

  async function handle(method, params = {}) {
    const asked = params._meta?.['io.modelcontextprotocol/protocolVersion']
    if (asked && asked !== MODERN) throw new RpcError(-32022, 'Unsupported protocol version', { supported: [MODERN], requested: asked })
    const cache = { ttlMs: 300000, cacheScope: 'private' }
    const results = {
      initialize: () => ({
        protocolVersion: LEGACY.includes(params.protocolVersion) ? params.protocolVersion : LEGACY[0], capabilities, serverInfo, instructions,
      }),
      ping: () => ({}),
      'server/discover': () => ({ supportedVersions: [MODERN], capabilities, instructions, ...cache }),
      'tools/list': () => ({ tools: list, ...(asked ? cache : {}) }),
      'tools/call': () => call(params),
    }
    if (!Object.hasOwn(results, method)) throw new RpcError(-32601, `Method not found: ${method}`)
    const result = await results[method]()
    if (!asked) return result
    return { resultType: 'complete', ...result, _meta: { 'io.modelcontextprotocol/serverInfo': serverInfo } }
  }

  // stdout carries only protocol messages: use console.error for logs
  const send = (message) => process.stdout.write(`${JSON.stringify({ jsonrpc: '2.0', ...message })}\n`)
  readline.createInterface({ input: process.stdin }).on('line', async (line) => {
    if (!line.trim()) return
    let message
    try { message = JSON.parse(line) } catch { return send({ id: null, error: { code: -32700, message: 'Parse error' } }) }
    if (typeof message?.method !== 'string') return send({ id: message?.id ?? null, error: { code: -32600, message: 'Invalid request' } })
    if (message.id === undefined) return // notification
    try {
      send({ id: message.id, result: await handle(message.method, message.params) })
    } catch (error) {
      send({ id: message.id, error: { code: error.code ?? -32603, message: error.message, data: error.data } })
    }
  })
}

module.exports = { serve }
