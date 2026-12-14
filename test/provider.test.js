import assert from 'node:assert/strict'
import test from 'node:test'
import { apply } from '../index.js'

const root = new URL('..', import.meta.url).pathname

function harness() {
  const state = {
    provider: undefined,
    command: undefined,
    contexts: [],
    tools: [],
    preSteps: [],
    warnings: [],
    commands: [],
  }
  const scoped = {
    commands: { register(definition) { state.commands.push(definition); state.command = definition } },
    systemPrompt: { context(definition) { state.contexts.push(definition) } },
    tools: { register(definition) { state.tools.push(definition) } },
  }
  const ctx = {
    logger: { warn(message) { state.warnings.push(String(message)) } },
    get(name) {
      if (name === 'workingDirectory') return { get: () => root }
      return undefined
    },
    inject(_dependencies, callback) { callback(scoped) },
    on(event, listener, options) {
      if (event === 'agent/pre-step') state.preSteps.push({ listener, options })
    },
    skills: {
      registerProvider(create) {
        state.provider = create({ signal: new AbortController().signal, invalidate() {} })
      },
    },
  }
  apply(ctx)
  return state
}

test('apply 挂上技能提供者、中文目录、中文工具和 pstack-mode 命令', async () => {
  const state = harness()
  assert.deepEqual(state.warnings, [])
  assert.equal(state.provider.name, 'pstack-zh')
  assert.equal(state.command.name, 'pstack-mode')
  assert.equal(state.contexts.length, 1)
  assert.equal(state.contexts[0].name, 'pstack-zh-catalog')
  assert.equal(state.tools.length, 1)
  assert.equal(state.tools[0].name, 'pstack_skill_zh')
  assert.equal(state.preSteps.length, 2)
  assert.ok(state.preSteps.some(step => step.options?.prepend === true))
  const list = await state.provider.list()
  assert.equal(list.length, 61)
  for (const candidate of list) {
    assert.match(candidate.name, /^[a-z0-9]+(?:-[a-z0-9]+)*$/)
    assert.equal(candidate.provider, 'pstack-zh')
    assert.equal(candidate.source, 'bundled')
    assert.equal(candidate.invocation.modelInvocable, false)
    assert.equal(candidate.invocation.userInvocable, false)
  }
})

test('读取技能时注入中文 DSH 标头、角色路由与原始正文', async () => {
  const state = harness()
  const list = await state.provider.list()
  const mode = list.find(candidate => candidate.name === 'poteto-mode')
  const definition = await state.provider.get(mode)
  assert.equal(definition.provider, 'pstack-zh')
  assert.equal(definition.resourceBase.kind, 'directory')
  assert.equal(definition.invocation.modelInvocable, false)
  assert.match(definition.content, /pstack 中文版 on DeepSeek Harness/)
  assert.match(definition.content, /pstack_skill_zh\(name="主模式"\)/)
  assert.match(definition.content, /timeline_tree/)
  assert.match(definition.content, /## pstack role routes/)
  assert.match(definition.content, /# Poteto mode/)
  assert.ok(definition.content.indexOf('pstack 中文版') < definition.content.indexOf('## pstack role routes'))
  assert.ok(definition.content.indexOf('## pstack role routes') < definition.content.indexOf('# Poteto mode'))
})

test('setup-pstack 也不再暴露在内置英文技能目录或斜杠技能源中', async () => {
  const state = harness()
  const list = await state.provider.list()
  const setup = list.find(candidate => candidate.name === 'setup-pstack')
  assert.ok(setup)
  assert.equal(setup.invocation.modelInvocable, false)
  assert.equal(setup.invocation.userInvocable, false)
  const definition = await state.provider.get(setup)
  assert.match(definition.content, /pstack role routes/)
})

test('pstack-mode 接受中文参数并给出中文答复', () => {
  const state = harness()
  const signal = new AbortController().signal
  assert.equal(state.command.name, 'pstack-mode')
  const result = state.command.handler({
    agent: { session: { seq: 0, eventAt() {} } },
    rawInput: '状态',
    signal,
  })
  assert.equal(result.kind, 'success')
  assert.match(result.text, /当前为：关闭/)
  const bad = state.command.handler({
    agent: { session: { seq: 0, eventAt() {} } },
    rawInput: '乱写',
    signal,
  })
  assert.equal(bad.kind, 'error')
  assert.match(bad.text, /用法/)
})
