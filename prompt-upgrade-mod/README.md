# prompt-upgrade

A Claude Code **mod** that rewrites your prompt to be clearer and better
structured *before* it reaches the model — preserving your exact intent, scope,
and constraints. It never invents new requirements and never answers the prompt
itself; it only sharpens the wording.

## How it works

The mod hooks `prompt.submit`. For a prompt you typed yourself (composer /
bridge / Slack-ping origins only — peer, plugin, and system submissions are
left untouched), it sends the text to a fast model with a tight "rewrite, don't
answer" system prompt and submits the refined version in its place. If the model
call fails or times out, your original prompt goes through unchanged, so the mod
can never block or lose a message.

Two ways to trigger it:

- **Per prompt (opt-in):** start any prompt with `++`. Just that one prompt is
  upgraded; the `++` is stripped before sending.
- **Always on:** run `/upgrade-prompts` to toggle automatic upgrading of every
  typed prompt. Run it again to turn it back off. The setting persists across
  sessions.

The status line shows the current mode: `✦ prompt-upgrade: auto` when every
prompt is upgraded, or `✦ prompt-upgrade: ++` when only `++`-prefixed prompts are.

## Install

```
/plugin install prompt-upgrade --marketplace johnnyraw69/claude
```

(Requires a `.claude-plugin/marketplace.json` listing this mod in the repo root;
add one if you want to install it by marketplace. Otherwise point a
`--plugin-dir` at `prompt-upgrade-mod/` for local development.)

## Files

- `.claude-plugin/plugin.json` — manifest
- `hooks/hooks.json` — registers the hooks module
- `hooks/register.ts` — the mod (command, status line, prompt-upgrade hook)
- `hooks/register.test.ts` — tests (`claude plugin test prompt-upgrade-mod`)

## Develop

```
claude plugin validate prompt-upgrade-mod
claude plugin test     prompt-upgrade-mod
```
