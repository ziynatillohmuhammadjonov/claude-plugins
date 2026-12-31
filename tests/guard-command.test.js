const test = require('node:test')
const assert = require('node:assert')
const { decide } = require('../plugins/common/bin/guard-command.js')

const decision = (command, env = {}) => decide({ tool_input: { command } }, env)?.hookSpecificOutput.permissionDecision ?? null

const dangerous = [
  'php artisan migrate:fresh --seed',
  'php artisan --env=local migrate:refresh',
  'cd api && php artisan migrate:reset',
  './vendor/bin/sail artisan db:wipe',
  'docker compose exec -T app php artisan migrate:fresh',
  'docker compose exec app sh -c "php artisan migrate:fresh"',
  "bash -lc 'cd api; php artisan db:wipe'",
  'echo "$(php artisan db:wipe)"',
  'APP_ENV=local php artisan \\\n  migrate:fresh',
  'npx prisma migrate reset --force',
  'pnpm exec prisma db push --force-reset',
  'docker compose down -v',
  'docker compose -f dev.yml down --remove-orphans --volumes',
  'docker-compose down -v',
  'git push --force',
  'git push -f origin main',
  'git push -uf origin main',
  'git -C ../repo push --force-with-lease=main origin main',
  'git push origin +main',
  'git fetch && git reset --hard origin/main',
  "cat <<'EOF' > a.txt\ntext\nEOF\ngit reset --hard",
]
const safe = [
  'php artisan migrate',
  'php artisan migrate:status',
  'php artisan make:migration add_fresh',
  'git commit -m "docs: explain php artisan migrate:fresh"',
  "git commit -m \"$(cat <<'EOF'\nfix: block it\n\ngit push --force\nphp artisan db:wipe\nEOF\n)\"",
  "cat > notes.md <<'EOF'\ngit reset --hard\nEOF",
  'grep -rn "git push --force" docs',
  'grep -rn artisan migrate:fresh',
  'echo git push --force',
  'git push -u origin HEAD',
  'git push origin feature-force',
  'git push --follow-tags',
  'git reset --soft HEAD~1',
  'git log --oneline | grep reset',
  'docker compose down',
  'docker compose up -d -V',
  'docker compose down && docker volume ls -v',
  'npx prisma migrate dev',
  'ls # git push --force',
  '',
]

for (const command of dangerous) test(`stops: ${JSON.stringify(command)}`, () => {
  assert.equal(decision(command), 'ask')
  assert.equal(decision(command, { CLAUDE_UNATTENDED: '1' }), 'deny')
})
for (const command of safe) test(`allows: ${JSON.stringify(command)}`, () => {
  assert.equal(decision(command, { CLAUDE_UNATTENDED: '1' }), null)
})
