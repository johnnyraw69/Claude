# claude — Claude Code mods

A small collection of Claude Code **mods** (plugins that change Claude Code's
own behaviour via hooks and slash commands).

## Mods

### [`prompt-upgrade`](./prompt-upgrade-mod)
Rewrites a prompt you type to be clearer and better structured before it reaches
the model, preserving your intent. Trigger per-prompt with a `++` prefix, or
toggle auto mode with `/upgrade-prompts`. Shows the current mode in the status
line.

### [`gh-reverse-engineer`](./gh-reverse-engineer-mod)
Adds `/reverse-engineer` (alias `/re`) `owner/repo[@ref] [focus]`, which
scaffolds a thorough reverse-engineering brief — structure, architecture, data
flow, key modules — for the agent to execute with its real tools. Scoped to
comprehension of repositories you're authorized to access.

## Install

From a marketplace checkout of this repo:

```
/plugin marketplace add johnnyraw69/claude
/plugin install prompt-upgrade --marketplace johnnyraw69/claude
/plugin install gh-reverse-engineer --marketplace johnnyraw69/claude
```

Or point a `--plugin-dir` at either mod folder for local development.

## Develop

Each mod folder is a self-contained plugin:

```
claude plugin validate <mod-folder>
claude plugin test     <mod-folder>
```
