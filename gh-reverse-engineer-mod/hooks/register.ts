import type { Register } from 'claude-code'

// owner/repo slug (GitHub naming rules, loosely)
const SLUG = /^([A-Za-z0-9][A-Za-z0-9-]{0,38})\/([A-Za-z0-9._-]{1,100})$/

type Target = { owner: string; repo: string; ref?: string; focus?: string }

const USAGE =
  'Usage: /reverse-engineer <owner/repo>[@ref] [focus]\n' +
  'Examples:\n' +
  '  /reverse-engineer torvalds/linux\n' +
  '  /re facebook/react@main hooks internals\n' +
  '  /re https://github.com/openssl/openssl crypto/evp'

export function parseTarget(raw: string): Target | null {
  const trimmed = (raw ?? '').trim()
  if (!trimmed) return null

  const parts = trimmed.split(/\s+/)
  const first = parts[0]
  if (!first) return null
  const focus = parts.slice(1).join(' ').trim() || undefined

  let slug = first
  let ref: string | undefined

  // Accept a full GitHub URL as well as a bare slug.
  const url = slug.match(/github\.com\/([^/\s]+)\/([^/\s#?@]+)/i)
  if (url) {
    const owner = url[1]
    const repo = url[2]
    if (!owner || !repo) return null
    const after = slug.slice((url.index ?? 0) + url[0].length)
    const atMatch = after.match(/@([^/\s#?]+)/) ?? slug.match(/@([^/\s#?]+)\s*$/)
    if (atMatch && atMatch[1]) ref = atMatch[1]
    return { owner, repo: repo.replace(/\.git$/, ''), ref, focus }
  }

  const at = slug.indexOf('@')
  if (at !== -1) {
    ref = slug.slice(at + 1).trim() || undefined
    slug = slug.slice(0, at)
  }

  const m = slug.match(SLUG)
  if (!m) return null
  const owner = m[1]
  const repo = m[2]
  if (!owner || !repo) return null
  return { owner, repo: repo.replace(/\.git$/, ''), ref, focus }
}

function label(t: Target): string {
  return t.ref ? `${t.owner}/${t.repo}@${t.ref}` : `${t.owner}/${t.repo}`
}

function buildPrompt(t: Target): string {
  const target = label(t)
  const focusLine = t.focus
    ? `\nFocus the analysis on: ${t.focus}. Still give a whole-repo overview first, then go deep on the focus area.`
    : ''

  return [
    `Reverse-engineer the GitHub repository ${target} so I understand how it works.`,
    '',
    'Analyze only this repository, which I am authorized to access. The goal is comprehension and documentation of code that is already published — do not reproduce secrets or credentials you find, and if the repo is security-relevant, describe how it works for understanding rather than producing an operational attack.',
    '',
    'Steps:',
    `1. Make sure the repo is available in this session. If it is not already attached, attach it (add_repo for ${t.owner}/${t.repo}, then clone where instructed)${t.ref ? `, checking out ref \`${t.ref}\`` : ''}. If access is refused, say so and stop.`,
    '2. Get oriented: read README, docs, manifests (package.json, pyproject.toml, go.mod, Cargo.toml, Makefile, Dockerfile, CI configs) and the top-level directory layout.',
    '3. Identify the project: what it is, who it is for, the primary language(s), the build system, and how it is run or deployed.',
    '4. Map the structure: a directory-by-directory map of what each significant folder/module is responsible for.',
    '5. Find the entry points (main/CLI/server bootstrap/exported API) and trace the primary control flow and data flow from input to output.',
    '6. Call out the key modules, their responsibilities, and how they interact; note important data structures, algorithms, protocols, or state machines.',
    '7. List external dependencies and integrations (libraries, services, APIs, file formats) and what each is used for.',
    '8. Note anything security- or correctness-relevant for understanding: trust boundaries, input handling, auth, persistence.',
    '',
    'Deliver a written reverse-engineering report with: a one-paragraph summary, an architecture overview (with a text or Mermaid diagram of the main components and flow), the directory map, the key-module breakdown, the main execution paths, the dependency list, and open questions or areas worth a closer look.',
    focusLine,
  ].join('\n')
}

function run(args: string): { text: string; context?: readonly string[] } {
  const t = parseTarget(args)
  if (!t) {
    return { text: `I couldn't read a GitHub repo from that.\n\n${USAGE}` }
  }

  // Scaffold the task as hidden context the model reads and acts on with its
  // real tools (repo attach, file reading, GitHub MCP). `text` is the short
  // line the user sees; `context` carries the full reverse-engineering brief.
  return {
    text:
      `🔍 Reverse-engineering ${label(t)}${t.focus ? ` (focus: ${t.focus})` : ''} — ` +
      `mapping structure, architecture, and the main flows, then writing up a report.`,
    context: [buildPrompt(t)],
  }
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'reverse-engineer',
      description:
        'Reverse-engineer a GitHub repo — map its structure, architecture, data flow and key modules',
      argumentHint: 'owner/repo[@ref] [focus]',
    })
    await $.command.register({
      name: 're',
      description: 'Alias of /reverse-engineer — analyze a GitHub repo',
      argumentHint: 'owner/repo[@ref] [focus]',
    })

    return next(e)
  })

  on('command.run', { command: 'reverse-engineer' }, ($, e) => run(e.args))
  on('command.run', { command: 're' }, ($, e) => run(e.args))
}
