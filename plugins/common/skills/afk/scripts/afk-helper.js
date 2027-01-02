#!/usr/bin/env node
// Parsing helpers for afk.sh, so that it does not depend on jq.
const fs = require("fs");
const path = require("path");
const [cmd, file, arg] = process.argv.slice(2);
const read = (f) => fs.readFileSync(f === "-" ? 0 : f, "utf8");
const quote = (s) => `'${s.replace(/'/g, "'\\''")}'`;
const oneLine = (s) => String(s ?? "").replace(/\s+/g, " ").trim();

function phases(text) {
  const list = [];
  let current = null;
  let fenced = false;
  for (const line of text.split(/\r?\n/)) {
    if (/^\s*(```|~~~)/.test(line)) { fenced = !fenced; continue; }
    if (fenced) continue;
    const heading = line.match(/^(#{1,6})\s+(.*?)\s*$/);
    if (heading) {
      const phase = heading[2].match(/^Faza\s+(\d+)\s*:/i);
      if (phase) list.push((current = { n: phase[1], title: heading[2], open: 0, done: 0, deps: null }));
      else if (heading[1].length <= 3) current = null;
      continue;
    }
    const deps = current && line.match(/^\s*\*\*Bog.?liqlik:\*\*\s*(.*)$/i);
    // "yo'q" or "Faza 1, Faza 2: reason"
    if (deps) current.deps = /^yo.?q/i.test(deps[1]) ? [] : deps[1].split(":")[0].match(/\d+/g);
    const task = current && line.match(/^\s*[-*]\s+\[([ xX])\]/);
    if (task) current[task[1] === " " ? "open" : "done"]++;
  }
  // No readable field (older plans): assume the phase needs every phase before it
  list.forEach((p, i) => { p.deps ??= list.slice(0, i).map((q) => q.n); });
  return list;
}

// Every task ends with these. A force push is left out: guard-command.js refuses it on purpose.
const gitSteps = (command) => [...command.matchAll(/(?:^|&&|\|\||[;\n])\s*(git (?:commit|push))\b([^;&|\n]*)/g)]
  .filter(([, , args]) => !/\s(--force|-f\b|\+)/.test(args)).map(([, step]) => step);

// Whether a permission rule covers a Bash command
function covers(rule, command) {
  const pattern = rule.match(/^Bash\((.*)\)$/)?.[1].replace(/:\*$/, " *");
  if (pattern === undefined) return rule === "Bash";
  const source = pattern.replace(/[.+?^${}()|[\]\\]/g, "\\$&").replace(/ \*$/, "( .*)?").replace(/(?<!\.)\*/g, ".*");
  return new RegExp(`^${source}$`).test(command);
}

const stopsGit = (rule) => ["git commit -m x", "git push -u origin HEAD"].some((command) => covers(rule, command));

// Lists are joined, for single values b wins
function merge(a, b) {
  if (Array.isArray(a) && Array.isArray(b)) return [...new Set([...a, ...b])];
  const plain = (v) => v && typeof v === "object" && !Array.isArray(v);
  if (!plain(a) || !plain(b)) return b === undefined ? a : b;
  return Object.fromEntries([...new Set([...Object.keys(a), ...Object.keys(b)])].map((k) => [k, merge(a[k], b[k])]));
}

// The exact command a session is told to use for a check script
const checkCall = (script) => `bash ${/^[\w./-]+$/.test(script) ? script : quote(script)}`;

const commands = {
  // number <TAB> open tasks <TAB> done tasks <TAB> needed phases (1,2 or -) <TAB> title
  phases() {
    const list = phases(read(file));
    if (!list.length) throw new Error("rejada `### Faza N: ...` sarlavhasi topilmadi");
    if (new Set(list.map((p) => p.n)).size !== list.length) throw new Error("rejada faza raqami takrorlangan");
    for (const p of list) if (!p.open && !p.done) throw new Error(`"${p.title}" da topshiriq yo'q`);
    for (const p of list)
      for (const d of p.deps)
        if (d === p.n || !list.some((q) => q.n === d)) throw new Error(`"${p.title}" noto'g'ri fazaga bog'langan: ${d}`);
    for (const p of list) console.log([p.n, p.open, p.done, p.deps.join(",") || "-", p.title].join("\t"));
  },

  // checks <folder> <project folder> <command>... [--pr <command>...] Writes one script per check command. With /setup-permissions,
  // Claude Code keeps a command with `$(...)`, `cd`, `|` or `&&` in the sandbox even when it is excluded, and a
  // script call has none of these. Start the session with `--add-dir <folder>`: with
  // blockReadsOutsideWorkingDirectories an allow rule does not cover a script outside the working directories.
  // That flag also opens the folder for writing, so the settings close it again.
  // Prints the session settings on the first line, then the rules for the prompt.
  checks() {
    const [dir, tree, ...rest] = process.argv.slice(3);
    const split = rest.indexOf("--pr");
    const list = rest.filter((_, i) => i !== split);
    const slow = (i) => split >= 0 && i >= split;
    fs.rmSync(dir, { recursive: true, force: true });
    fs.mkdirSync(dir, { recursive: true });
    const runs = list.map((command, i) => {
      const script = path.join(dir, `check-${i + 1}.sh`);
      fs.writeFileSync(script, `#!/usr/bin/env bash
# Written by the loop, runs outside the sandbox
if [ "\${1:-}" = --probe ]; then : > ${quote(`${script}.ok`)}; exit; fi
cd ${quote(tree)} || exit
command=${quote(command)}
[ $# -eq 0 ] || command+=" $(printf '%q ' "$@")"
exec bash -c "$command"
`);
      return checkCall(script);
    });
    const rules = runs.map((run) => `${run} *`);
    const text = [
      `Loyihaning tekshiruv buyruqlari skriptga yozilgan. Ular loyiha ildizida va sandbox'dan tashqarida ishlaydi. Har birini aynan shu ko'rinishda, alohida buyruq qilib ber: \`cd\`, \`&&\`, \`|\` yoki faylga yo'naltirish qo'shilsa, sandbox'da qolib ketadi. Oxiriga test fayli yoki filtri qo'shish mumkin. Testlarni topshiriq davomida faqat filtr bilan ishlat: to'liq holda loop o'zi sessiyadan keyin ishga tushiradi.`,
      ...runs.map((run, i) => `- ${run} → ${list[i]}${slow(i) ? " (sekin: filtrsiz ishga tushirma, to'liq holda loop faza oxirida bir marta ishlatadi)" : ""}`),
    ].join("\n");
    // A subagent, such as the one that runs code-review, does not get the appended system prompt
    const forSubagents = `Sen odamsiz ishlayotgan loop sessiyasining yordamchi agentisan.
${text}
Faqat senga berilgan o'zgarish doirasida ishla. Rejadagi boshqa topshiriq yoki issue'ga tegishli kodni yozma, uni hisobotda ayt.
Hisobotni oddiy matnli oxirgi javob qilib ber. StructuredOutput'ni chaqirma: undagi matn asosiy sessiyaga yetib bormaydi.`;
    const context = path.join(dir, "subagent.json");
    fs.writeFileSync(context, JSON.stringify({ hookSpecificOutput: { hookEventName: "SubagentStart", additionalContext: forSubagents } }));
    // Leaving the sandbox is not a permission: without "allow" the auto mode classifier can still block the script
    console.log(JSON.stringify({
      permissions: { allow: rules.map((rule) => `Bash(${rule})`), deny: [`Edit(/${dir}/**)`] }, // "//" starts an absolute path
      sandbox: { excludedCommands: rules, filesystem: { denyWrite: [dir] } },
      hooks: { SubagentStart: [{ hooks: [{ type: "command", command: `cat ${quote(context)}` }] }] },
    }));
    console.log(text);
  },

  // git_rules <settings.json or ->  Rules that stop a session from committing or pushing: nobody is there to answer an "ask"
  git_rules() {
    const text = read(file);
    const permissions = (text.trim() && JSON.parse(text).permissions) || {};
    for (const kind of ["deny", "ask"])
      for (const rule of permissions[kind] || [])
        if (stopsGit(rule)) console.log(`${kind}: ${rule}`);
  },

  // profile <session settings> <plan name> <main branch> <base branch>, project settings on stdin
  // Prints the settings of a loop session, then the project rules that were left out. The project file itself is
  // hidden from the session: an "ask" or "deny" in it wins over every "allow", and it differs from branch to branch.
  // Only the rules that stop a commit or a push are left out, the rest of the file still applies.
  profile() {
    const [session, name, ...branches] = process.argv.slice(3);
    const text = read("-");
    const project = text.trim() ? JSON.parse(text) : {};
    const left = [];
    for (const kind of ["deny", "ask"]) {
      if (!project.permissions?.[kind]) continue;
      left.push(...project.permissions[kind].filter(stopsGit).map((rule) => `${kind}: ${rule}`));
      project.permissions[kind] = project.permissions[kind].filter((rule) => !stopsGit(rule));
    }
    const push = ["", "-u "].flatMap((u) => ["HEAD", `feat/${name}-*`].map((to) => `git push ${u}origin ${to}`));
    const loop = {
      permissions: {
        allow: ["git add *", "git commit *", "git fetch *", ...push, "gh pr create *", "gh pr edit *", "gh pr view *", "gh pr list *", "gh issue list *", "gh issue view *"].map((c) => `Bash(${c})`),
        // The loop merges, after its own checks
        deny: ["gh pr merge *", "git push --force*", "git push -f *", ...branches.flatMap((b) => [`git push * ${b}`, `git push * ${b} *`, `git push *:${b}`, `git push *refs/heads/${b}`])].map((c) => `Bash(${c})`),
      },
      sandbox: { excludedCommands: ["gh *", "git push *", "git pull *", "git fetch *", "git ls-remote *", "git status *"] },
    };
    console.log(JSON.stringify(merge(merge(project, loop), JSON.parse(session))));
    for (const rule of left) console.log(rule);
  },

  // limits <settings.json>  The part of the user settings that decides what a session may do
  limits() {
    const { permissions, sandbox, autoMode, hooks } = JSON.parse(read(file));
    console.log(JSON.stringify({ permissions, sandbox, autoMode, hooks }));
  },

  // denied <log> <folder>  Check scripts, git commit and git push whose last call in the session was refused by the permission system.
  // A check that ran and failed does not count, nor does a script inside a longer command: that call was wrong.
  denied() {
    const dir = process.argv[4];
    const calls = fs.readdirSync(dir).filter((f) => /^check-\d+\.sh$/.test(f)).sort().map((f) => checkCall(path.join(dir, f)));
    const asked = new Map(); // tool call -> check script or git steps
    const refused = new Set();
    for (const line of read(file).split("\n")) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      for (const d of (event?.type === "result" && event.permission_denials) || []) refused.add(d.tool_use_id);
      const content = Array.isArray(event?.message?.content) ? event.message.content : [];
      for (const block of content) {
        if (block.type === "tool_use" && block.name === "Bash") {
          const command = String(block.input?.command || "").trim();
          const call = calls.find((c) => command === c || command.startsWith(`${c} `));
          asked.set(block.id, call ? [call] : gitSteps(command));
        }
        if (block.type === "tool_result" && block.is_error) {
          const text = typeof block.content === "string" ? block.content : (block.content || []).map((c) => c.text || "").join(" ");
          if (/^Permission (for this action was|to use .* has been) denied/.test(text)) refused.add(block.tool_use_id);
        }
      }
    }
    const last = new Map();
    for (const [id, steps] of asked) for (const step of steps) last.set(step, refused.has(id));
    for (const [call, no] of last) if (no) console.log(call);
  },

  // Names of the package.json scripts worth running, in order
  scripts() {
    const scripts = JSON.parse(read(file)).scripts || {};
    const pick = (...names) => names.find((n) => scripts[n]);
    const test = /no test specified/.test(scripts.test || "") ? undefined : pick("test");
    for (const name of [pick("lint"), pick("typecheck", "type-check", "check-types"), test, pick("build")])
      if (name) console.log(name);
  },

  // Four lines: ok|limit|error|none, limit reset time (epoch), status/verdict, details
  result() {
    let limit = {};
    let result = null;
    for (const line of read(file).split("\n")) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      if (event?.type === "rate_limit_event") limit = event.rate_limit_info || {};
      if (event?.type === "result") result = event;
    }
    const rejected = limit.status === "rejected";
    const text = oneLine(result?.result || (result?.errors || []).join(" "));
    const limited = result
      ? result.is_error && (rejected || result.api_error_status === 429 || /\b(hit|reached) your\b.*\blimit|usage limit/i.test(text))
      : rejected;
    const state = limited ? "limit" : !result ? "none" : result.is_error ? "error" : "ok";
    const out = result?.structured_output || {};
    const problems = (out.problems || []).map(oneLine).join(" | ");
    console.log(state);
    console.log(limited && rejected && limit.resetsAt ? Math.ceil(limit.resetsAt) : 0);
    console.log(oneLine(out.status || out.verdict));
    console.log(state === "error" ? text : oneLine(out.reason || problems));
  },

  // turns <TAB> new input <TAB> cached input <TAB> output <TAB> largest context
  usage() {
    const messages = new Map();
    let result = null;
    for (const line of read(file).split("\n")) {
      let event;
      try { event = JSON.parse(line); } catch { continue; }
      // One message can span several events, the last one has the final numbers
      if (event?.type === "assistant" && event.message?.usage) messages.set(event.message.id, event.message.usage);
      if (event?.type === "result") result = event;
    }
    const seen = [...messages.values()].map((u) => ({
      fresh: (u.input_tokens || 0) + (u.cache_creation_input_tokens || 0), cached: u.cache_read_input_tokens || 0, out: u.output_tokens || 0,
    }));
    // The result also counts subagents; a session that was cut off has no result
    const models = Object.values(result?.modelUsage || {}).map((u) => ({
      fresh: (u.inputTokens || 0) + (u.cacheCreationInputTokens || 0), cached: u.cacheReadInputTokens || 0, out: u.outputTokens || 0,
    }));
    const sum = (key) => (models.length ? models : seen).reduce((total, u) => total + u[key], 0);
    const peak = Math.max(0, ...seen.map((u) => u.fresh + u.cached));
    console.log([result?.num_turns ?? messages.size, sum("fresh"), sum("cached"), sum("out"), peak].join("\t"));
  },

  // Reads one CI state per line: none | pending | passed | failed
  ci() {
    const states = read("-").split("\n").map((s) => s.trim()).filter(Boolean);
    const good = ["SUCCESS", "NEUTRAL", "SKIPPED"];
    const waiting = ["PENDING", "EXPECTED"];
    if (!states.length) console.log("none");
    else if (states.some((s) => !good.includes(s) && !waiting.includes(s))) console.log("failed");
    else console.log(states.some((s) => waiting.includes(s)) ? "pending" : "passed");
  },
};

try {
  if (!commands[cmd]) throw new Error(`noma'lum buyruq: ${cmd}`);
  commands[cmd](arg);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
