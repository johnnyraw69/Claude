import { mock, test, expect } from 'claude-code/testing'

test('the command toggles auto mode and reports the new state', async ($, on) => {
  mock.store(on, {})

  const first = await $.command.run({ command: 'upgrade-prompts' })
  expect(first.text).toContain('ON')

  const second = await $.command.run({ command: 'upgrade-prompts' })
  expect(second.text).toContain('OFF')
})

test('a non-human (plugin-origin) prompt is passed through untouched even with auto on', async ($, on) => {
  mock.clock(on)
  mock.store(on, { auto: true })

  let seen: string | undefined
  // The bottom of the chain: records what reached it and answers for the engine.
  on('prompt.submit', ($, e) => {
    seen = e.text
    return { text: e.text }
  })

  const text = 'please refactor the parser module and add tests'
  await $.prompt.submit({ text })

  // Origin is `plugin` (a programmatic submission), so the mod must not rewrite it.
  expect(seen).toBe(text)
})
