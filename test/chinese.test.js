import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import {
  createChineseTool,
  installChineseSupport,
  validateCatalog,
} from '../lib/chinese.js'

const root = fileURLToPath(new URL('..', import.meta.url))
const catalog = validateCatalog(JSON.parse(readFileSync(join(root, 'lib', 'catalog.zh.json'), 'utf8')))

function definition(id) {
  const entry = catalog.skills.find(skill => skill.id === id)
  return {
    name: id,
    description: entry.summary,
    invocation: { modelInvocable: false, userInvocable: true },
    source: 'bundled',
    provider: 'pstack-zh',
    path: join(root, 'skills', id, 'SKILL.md'),
    resourceBase: { kind: 'directory', path: join(root, 'skills', id) },
    content: `BODY OF ${id}`,
  }
}

function makeToolHarness() {
  const calls = []
  const ctx = {
    logger: { warn() {} },
    get(name) {
      if (name === 'workingDirectory') return { get: () => root }
      return undefined
    },
    skills: {
      async get(id, options) {
        calls.push({ id, options })
        return definition(id)
      },
    },
  }
  return { tool: createChineseTool(ctx, catalog), calls }
}

test('pstack_skill_zh 的 schema 使用中文名参数并声明文本输出', () => {
  const { tool } = makeToolHarness()
  assert.equal(tool.name, 'pstack_skill_zh')
  assert.equal(tool.parameters.properties.name.type, 'string')
  assert.deepEqual(tool.parameters.required ?? [], [])
  assert.match(tool.description, /中文名/)
  assert.deepEqual(tool.output.render({}, { text: '内容' }), [{ type: 'text', text: '内容' }])
})

test('pstack_skill_zh 省略名称返回中文简介目录，传入中文名返回完整技能包装', async () => {
  const { tool, calls } = makeToolHarness()
  const listed = await tool.execute({}, { agent: undefined, signal: new AbortController().signal })
  assert.match(listed.text, /pstack 中文技能目录（共 61 个）/)
  assert.match(listed.text, /\/主模式（内部标识 poteto-mode）/)
  assert.equal(calls.length, 0)

  const signal = new AbortController().signal
  const loaded = await tool.execute({ name: '主模式' }, { agent: undefined, signal })
  assert.match(loaded.text, /<skill_content name="主模式">/)
  assert.match(loaded.text, /内部标识：poteto-mode/)
  assert.match(loaded.text, /BODY OF poteto-mode/)
  assert.match(loaded.text, /Base directory for this skill:/)
  assert.equal(calls.length, 1)
  assert.equal(calls[0].id, 'poteto-mode')
  await assert.rejects(
    tool.execute({ name: '不存在的技能' }, { agent: undefined, signal }),
    /未知的中文技能/,
  )
})

test('用户输入 /中文名 时按普通技能调用注入中文名包装，且不重复注入', async () => {
  const state = {}
  const ctx = {
    logger: { warn() {} },
    get(name) {
      if (name === 'workingDirectory') return { get: () => root }
      return undefined
    },
    inject(_deps, callback) {
      callback({
        systemPrompt: { context(contribution) { state.context = contribution } },
        tools: { register(tool) { state.tool = tool } },
      })
    },
    on(event, listener, options) {
      if (event === 'agent/pre-step') {
        state.preStep = listener
        state.preStepOptions = options
      }
    },
    skills: {
      async get(id) { return definition(id) },
    },
  }
  installChineseSupport(ctx, { catalog })
  assert.equal(state.context.name, 'pstack-zh-catalog')
  assert.equal(state.context.order, 230)
  assert.match(state.context.text, /主模式/)
  assert.equal(state.tool.name, 'pstack_skill_zh')
  assert.deepEqual(state.preStepOptions, { prepend: true })

  const messages = [{ role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '/主模式 修复这个缺陷' }] }]
  const next = async () => ({ kind: 'enter', messages })
  const decision = await state.preStep(
    { agent: { session: { header: { cwd: root } } }, messages, signal: new AbortController().signal },
    next,
  )
  assert.equal(decision.messages.length, 2)
  const injected = decision.messages[1]
  assert.equal(injected.role, 'user')
  assert.equal(injected.source.kind, 'skill-invocation')
  assert.equal(injected.source.name, '主模式')
  assert.equal(injected.source.form, 'instructions')
  assert.match(injected.content[0].text, /<skill_content name="主模式">/)
  assert.ok(Object.isFrozen(injected))

  const already = await state.preStep(
    {
      agent: { session: { header: { cwd: root } } },
      messages,
      signal: new AbortController().signal,
    },
    async () => ({ kind: 'enter', messages: [messages[0], injected] }),
  )
  assert.equal(already.messages.length, 2)
})

test('非用户来源、已拒绝的步骤和普通路径不会被当作中文技能调用', async () => {
  const state = {}
  let loads = 0
  const ctx = {
    logger: { warn() {} },
    get() { return undefined },
    inject() {},
    on(_event, listener) { state.preStep = listener },
    skills: { async get() { loads += 1; return definition('poteto-mode') } },
  }
  installChineseSupport(ctx, { catalog })
  const signal = new AbortController().signal
  const agent = { session: { header: {} } }
  const rejected = await state.preStep({ agent, messages: [], signal }, async () => ({ kind: 'reject' }))
  assert.equal(rejected.kind, 'reject')
  const pathMessage = { role: 'user', source: { kind: 'user' }, content: [{ type: 'text', text: '请检查 /usr/bin 目录' }] }
  const none = await state.preStep({ agent, messages: [pathMessage], signal }, async () => ({ kind: 'enter', messages: [pathMessage] }))
  assert.equal(none.messages.length, 1)
  assert.equal(loads, 0)
})
