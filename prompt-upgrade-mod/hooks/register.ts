import type { EngineInterface, Register } from 'claude-code'

// Persisted across sessions in $.store: is "upgrade every prompt" mode on?
const AUTO_KEY = 'auto'

// Explicit per-prompt opt-in: a prompt beginning with `++` is always upgraded,
// whatever the auto-mode setting. The sigil itself is stripped before sending.
const SIGIL = /^\s*\+\+\s*/

// A fast, capable model for the rewrite. Kept bounded so a slow or failing
// call never holds up the user's prompt.
const UPGRADE_MODEL = 'sonnet'
const UPGRADE_TIMEOUT_MS = 20_000

// Origins that represent a human composing a prompt. We only ever touch these:
// peer/plugin/scheduled/notification submissions are passed through untouched.
const HUMAN_ORIGINS = new Set(['composer', 'bridge', 'slack-ping'])

const SYSTEM = `You rewrite a user's instruction to a coding agent so it is clearer, more specific, and better structured — WITHOUT changing what they are asking for.

Rules:
- Preserve the user's exact intent, scope, and constraints. Never add new requirements, tasks, or assumptions they did not state.
- Resolve vagueness only where the instruction already implies the answer; never invent details.
- Keep any code, file paths, URLs, identifiers, and quoted text verbatim.
- Be concise. Do not pad or add commentary.
- Do NOT answer, perform, or begin the instruction. Only rewrite the instruction itself.
- Output ONLY the rewritten instruction — no preamble, no surrounding quotes, no notes.`

function shouldSkip(text: string): boolean {
  const t = text.trim()
  if (t.length < 8) return true // too short to meaningfully upgrade
  if (t.startsWith('/')) return true // slash command
  return false
}

async function isAuto($: EngineInterface): Promise<boolean> {
  return (await $.store.get(AUTO_KEY)) === true
}

async function refreshStatus($: EngineInterface): Promise<void> {
  const auto = await isAuto($)
  $.ui.status(auto ? '✦ prompt-upgrade: auto' : '✦ prompt-upgrade: ++')
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'upgrade-prompts',
      description:
        'Toggle automatic prompt upgrading on/off (or prefix any single prompt with ++ to upgrade just that one)',
    })
    await refreshStatus($)

    return next(e)
  })

  on('command.run', { command: 'upgrade-prompts' }, async $ => {
    const now = !(await isAuto($))
    await $.store.set(AUTO_KEY, now)
    await refreshStatus($)

    return {
      text: now
        ? 'Prompt upgrading is now ON for every prompt. Run /upgrade-prompts again to turn it off.'
        : 'Prompt upgrading is now OFF. Prefix any single prompt with ++ to upgrade just that one.',
    }
  })

  on('prompt.submit', async ($, e, next) => {
    try {
      if (!HUMAN_ORIGINS.has(e.origin.kind)) {
        return next(e)
      }

      const sigil = SIGIL.test(e.text)
      const wanted = sigil || (await isAuto($))
      if (!wanted) {
        return next(e)
      }

      const original = sigil ? e.text.replace(SIGIL, '') : e.text
      if (shouldSkip(original)) {
        // A bare `++` (or near-empty) just submits the stripped text as-is.
        return next(sigil ? { ...e, text: original } : e)
      }

      const r = await $.model.complete({
        model: UPGRADE_MODEL,
        system: SYSTEM,
        prompt: original,
        effort: 'medium',
        maxTokens: 2048,
        timeoutMs: UPGRADE_TIMEOUT_MS,
      })

      if (!r.isAnswered || r.text.trim().length === 0) {
        // Never block the user on an upgrade failure: send what they typed
        // (sigil stripped) and tell them why it wasn't upgraded.
        if (!r.isAnswered) {
          $.ui.toast(`prompt-upgrade: skipped (${r.reason})`)
        }
        return next(sigil ? { ...e, text: original } : e)
      }

      const upgraded = r.text.trim()
      $.ui.toast('prompt-upgrade: prompt refined')

      return next({ ...e, text: upgraded })
    } catch {
      // Any unexpected failure falls back to the user's own prompt untouched.
      return next(e)
    }
  }).catch(($, e, next) => next(e))
}
