# gh-reverse-engineer

A Claude Code **mod** that adds a slash command to reverse-engineer any GitHub
repository you're authorized to access — mapping its structure, architecture,
data flow, and key modules, then writing up a report.

## Usage

```
/reverse-engineer <owner/repo>[@ref] [focus]
/re               <owner/repo>[@ref] [focus]      # alias
```

Examples:

```
/reverse-engineer torvalds/linux
/re facebook/react@main hooks internals
/re https://github.com/openssl/openssl crypto/evp
```

The argument is a GitHub `owner/repo` slug or URL, optionally with `@ref`
(branch/tag/commit) and a free-text focus area.

## How it works

The command doesn't do the analysis inside the sandboxed hook (which has no
network). Instead it parses the target and returns a structured
reverse-engineering **brief as hidden model context** — the agent then executes
it with its real tools: attach/clone the repo, read the README, manifests, and
source, trace entry points and the main control/data flow, and produce a report
with an architecture overview (and a Mermaid diagram), a directory map, a
key-module breakdown, the dependency list, and open questions.

It's scoped to comprehension of code that's already published: analyze only
repos you're authorized to access, and don't reproduce any secrets found.

## Files

- `.claude-plugin/plugin.json` — manifest
- `hooks/hooks.json` — registers the hooks module
- `hooks/register.ts` — the mod (two commands + the brief builder)
- `hooks/register.test.ts` — tests (`claude plugin test gh-reverse-engineer-mod`)

## Develop

```
claude plugin validate gh-reverse-engineer-mod
claude plugin test     gh-reverse-engineer-mod
```
