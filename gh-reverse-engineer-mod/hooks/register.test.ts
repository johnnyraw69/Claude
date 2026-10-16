import { test, expect } from 'claude-code/testing'
import { parseTarget } from './register'

test('parseTarget reads slugs, refs, URLs, and focus', () => {
  expect(parseTarget('torvalds/linux')).toEqual({
    owner: 'torvalds',
    repo: 'linux',
    ref: undefined,
    focus: undefined,
  })
  expect(parseTarget('facebook/react@main hooks internals')).toEqual({
    owner: 'facebook',
    repo: 'react',
    ref: 'main',
    focus: 'hooks internals',
  })
  expect(parseTarget('https://github.com/openssl/openssl.git crypto')).toEqual({
    owner: 'openssl',
    repo: 'openssl',
    ref: undefined,
    focus: 'crypto',
  })
  expect(parseTarget('not-a-repo')).toBe(null)
  expect(parseTarget('')).toBe(null)
})

test('bad args return usage and leave no context for the model', async $ => {
  const r = await $.command.run({ command: 're', args: 'not a repo' })
  expect(r.text).toContain('Usage')
  expect(r.context).toBe(undefined)
})

test('a valid target records a reverse-engineering brief as model context', async $ => {
  const r = await $.command.run({
    command: 'reverse-engineer',
    args: 'torvalds/linux subsystem: scheduler',
  })

  expect(r.text).toContain('torvalds/linux')
  const brief = (r.context ?? []).join('\n')
  expect(brief).toContain('Reverse-engineer the GitHub repository torvalds/linux')
  expect(brief).toContain('scheduler')
  expect(brief).toContain('add_repo')
})
