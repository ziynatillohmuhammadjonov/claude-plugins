#!/usr/bin/env node
// Limits Claude Code to the project folder: merges permission and sandbox rules into the user settings.
// Usage: permissions.js [--apply] [--strict] [--file <settings.json>]
// Without --apply it only shows the changes. A backup is written next to the file.
const fs = require('fs')
const os = require('os')
const path = require('path')

const args = process.argv.slice(2)
const option = (name) => (args.includes(name) ? args[args.indexOf(name) + 1] : undefined)
const file = option('--file') || path.join(process.env.CLAUDE_CONFIG_DIR || path.join(os.homedir(), '.claude'), 'settings.json')
const exists = (p) => fs.existsSync(p.replace(/^~/, os.homedir()))

function rules() {
  const read = ['~/.nvm', '~/.volta', '~/.asdf', '~/.bun', '~/.local/share/fnm', '~/.local/share/mise', '~/.local/share/pnpm', '~/.local/bin',
    '~/.npm', '~/.yarn', '~/.cache/pnpm', '~/.cache/composer', '~/.cache/ms-playwright', '~/.gitconfig', '~/.config/git', '~/.claude/plugins'].filter(exists)
  // Caches only: a writable ~/.local/bin or ~/.nvm would let a command replace programs that run outside the sandbox
  const write = ['~/.npm', '~/.yarn', '~/.local/share/pnpm/store', '~/.cache/pnpm', '~/.local/state/pnpm', '~/.cache/composer'].filter(exists)
  const env = {}
  if (exists('~/.local/share/pnpm/store')) {
    // Otherwise pnpm creates .pnpm-store inside the project
    env.pnpm_config_store_dir = path.join(os.homedir(), '.local/share/pnpm/store')
    if (process.platform === 'linux') {
      const uid = process.getuid()
      for (const n of ['dir-locks', 'modules-swaps', 'store-operation-locks', 'verify-deps-install-locks']) write.push(`/run/user/${uid}/pnpm-${n}-${uid}`)
    }
  }
  const secrets = ['.env', '.env.local', '.env.production', '.env.staging', '*.pem', '*.key']
  return {
    ...(Object.keys(env).length ? { env } : {}),
    permissions: {
      blockReadsOutsideWorkingDirectories: true,
      blockWritesOutsideWorkingDirectories: true,
      disableBypassPermissionsMode: 'disable',
      // "ask", not "deny": a denied read also applies to the sandbox, and then builds and tests cannot load .env
      ask: secrets.flatMap((s) => [`Read(${s})`, `Edit(${s})`]),
      deny: ['Bash(sudo *)', 'Bash(su *)', 'Bash(doas *)'],
    },
    sandbox: {
      enabled: true,
      failIfUnavailable: true,
      autoAllowBashIfSandboxed: true,
      ...(args.includes('--strict') ? { allowUnsandboxedCommands: false } : {}),
      // These need the Docker socket, the GitHub login or SSH keys. "git status" shows the sandbox's own files inside it
      excludedCommands: ['docker compose *', 'gh *', 'git push *', 'git pull *', 'git fetch *', 'git ls-remote *', 'git status *'],
      filesystem: { allowRead: read, allowWrite: write },
      network: {
        allowLocalBinding: true,
        allowedDomains: ['github.com', 'api.github.com', 'codeload.github.com', 'raw.githubusercontent.com', 'objects.githubusercontent.com',
          'registry.npmjs.org', 'registry.yarnpkg.com', 'packagist.org', 'repo.packagist.org', 'api.expo.dev'],
      },
    },
  }
}

// Adds to lists, replaces single values, keeps everything else
function merge(current, wanted, changes, at = '') {
  const result = { ...current }
  for (const [key, value] of Object.entries(wanted)) {
    const name = at ? `${at}.${key}` : key
    const old = current?.[key]
    if (Array.isArray(value)) {
      const added = value.filter((v) => !(old || []).includes(v))
      result[key] = [...(old || []), ...added]
      if (added.length) changes.push(`+ ${name}: ${added.join(', ')}`)
    } else if (typeof value === 'object') {
      result[key] = merge(old || {}, value, changes, name)
    } else if (old !== value) {
      result[key] = value
      changes.push(`${old === undefined ? '+' : '~'} ${name}: ${old === undefined ? '' : `${JSON.stringify(old)} → `}${JSON.stringify(value)}`)
    }
  }
  return result
}

let current = {}
if (fs.existsSync(file)) {
  try {
    current = JSON.parse(fs.readFileSync(file, 'utf8'))
  } catch (error) {
    console.error(`${file} o'qilmadi, hech narsa o'zgarmadi: ${error.message}`)
    process.exit(2)
  }
}
const changes = []
const next = merge(current, rules(), changes)
if (!changes.length) {
  console.log(`${file}: hammasi sozlangan`)
} else {
  console.log(`${file}\n${changes.join('\n')}`)
  if (args.includes('--apply')) {
    if (fs.existsSync(file)) {
      const backup = `${file}.backup-${new Date().toISOString().replace(/[:.]/g, '-')}`
      fs.copyFileSync(file, backup)
      console.log(`\nZaxira: ${backup}`)
    }
    fs.mkdirSync(path.dirname(file), { recursive: true })
    fs.writeFileSync(file, `${JSON.stringify(next, null, 2)}\n`)
    console.log("Yozildi. Claude Code'ni qayta oching.")
  } else {
    console.log("\nHali yozilmadi. Yozish uchun: --apply")
  }
}
