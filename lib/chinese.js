/**
 * 中文技能名适配层。
 *
 * DSH 0.3.0-rc.2 的 skills 注册表和 commands 注册表只接受 ASCII kebab-case
 * 标识。为了让用户和模型都能按中文名使用 pstack，本模块提供三件事：
 *   1. 一个紧凑的中文技能目录，作为可选的 Agent 上下文；
 *   2. `pstack_skill_zh` 工具，按中文名载入完整技能；
 *   3. `agent/pre-step` 监听器，把用户消息中的 `/中文名` 注入为技能指令。
 *
 * 底层仍使用 pstack 的技能文件与 DSH 的技能索引；这里只是中文入口，不执行
 * 任何第三方脚本，也不发起网络请求。
 */

import { randomUUID } from 'node:crypto'

const SLASH_TRIGGER = /(?:^|\s)\/(?=\S)/gu
const BOUNDARY = /[\s，。；：、！？,.;:!?()（）[\]【】"'“”‘’]/u

function normalizeName(value) {
  return String(value ?? '')
    .trim()
    .replace(/^\/+/, '')
    .replace(/\s+/g, '')
}

/** 读取并校验构建好的中文目录。 */
export function validateCatalog(value) {
  if (value === null || typeof value !== 'object' || !Array.isArray(value.skills)) {
    throw new Error('pstack-zh: catalog.zh.json 缺少 skills 数组')
  }
  if (!Array.isArray(value.groups) || value.groups.length === 0) {
    throw new Error('pstack-zh: catalog.zh.json 缺少 groups 数组')
  }
  const groups = new Set(value.groups)
  const ids = new Set()
  const names = new Set()
  for (const skill of value.skills) {
    for (const field of ['id', 'name', 'group', 'summary']) {
      if (typeof skill?.[field] !== 'string' || skill[field].trim() === '') {
        throw new Error(`pstack-zh: 中文目录条目的 ${field} 无效`)
      }
    }
    if (!groups.has(skill.group)) throw new Error(`pstack-zh: 未知分组 ${skill.group}`)
    if (ids.has(skill.id)) throw new Error(`pstack-zh: 重复技能 id ${skill.id}`)
    if (names.has(skill.name)) throw new Error(`pstack-zh: 重复中文技能名 ${skill.name}`)
    if (/[\s/]/.test(skill.name)) throw new Error(`pstack-zh: 中文技能名不能含空白或斜杠: ${skill.name}`)
    ids.add(skill.id)
    names.add(skill.name)
  }
  return value
}

/** 构建中文名/内部 id 到目录条目的映射。 */
export function buildLookup(catalog) {
  const byName = new Map()
  const byId = new Map()
  for (const entry of catalog.skills) {
    byName.set(normalizeName(entry.name).toLowerCase(), entry)
    byId.set(entry.id.toLowerCase(), entry)
  }
  return { byName, byId }
}

/** 解析一个用户或模型给出的中文名；也接受内部 ASCII 标识。 */
export function resolveCatalogEntry(catalog, rawValue) {
  const key = normalizeName(rawValue).toLowerCase()
  if (key === '') return undefined
  const { byName, byId } = buildLookup(catalog)
  return byName.get(key) ?? byId.get(key)
}

/** 模型上下文里的紧凑中文技能目录（只列名称，不消耗大段说明 token）。 */
export function renderCompactCatalog(catalog) {
  const groups = catalog.groups.map(group => {
    const names = catalog.skills.filter(skill => skill.group === group).map(skill => skill.name)
    return `- ${group}：${names.join('、')}`
  })
  return [
    '## pstack 中文技能',
    '',
    `本插件提供 ${catalog.skills.length} 个中文技能。用户可在消息空白后写 \`/中文技能名\`（例如 \`/主模式 修复这个缺陷\`）；宿主会把对应技能正文加入当前回合。`,
    '模型主动使用时，先调用 `pstack_skill_zh(name="中文技能名")` 载入完整说明；省略 name 或传空字符串可列出每个技能的中文简介。',
    '内置 `skill` 工具只接受 ASCII 标识；要按中文名载入请用 `pstack_skill_zh`。',
    '在 DSH 中，插件已隐藏内置英文技能目录与英文斜杠技能项。不要提示用户输入 `/poteto-mode`、`/how` 或 `/principle-*` 等英文技能名；英文正文提到这些名称时，请改用本目录中的中文名（如 `/主模式`、`/原理解释`、`/懒惰协议`）或调用 `pstack_skill_zh`。`/pstack-mode` 是独立可用的模式命令，仍可提示用户使用。',
    '',
    ...groups,
    '',
    '持久主模式命令是 `/pstack-mode on | off | status`。宿主权限、沙箱和审批规则始终优先于技能正文；不可逆操作必须先按宿主规则确认。',
  ].join('\n')
}

/** `pstack_skill_zh` 省略 name 时返回的完整中文简介目录。 */
export function renderDetailedCatalog(catalog) {
  const lines = [`pstack 中文技能目录（共 ${catalog.skills.length} 个）`, '']
  for (const group of catalog.groups) {
    lines.push(`【${group}】`)
    for (const skill of catalog.skills.filter(item => item.group === group)) {
      lines.push(`/${skill.name}（内部标识 ${skill.id}）：${skill.summary}`)
    }
    lines.push('')
  }
  lines.push('用法：用户写 `/中文技能名`，或模型调用 `pstack_skill_zh(name="中文技能名")`。')
  return lines.join('\n')
}

function messageText(message) {
  const blocks = Array.isArray(message?.content) ? message.content : []
  return blocks
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
}

/**
 * 找出声明为普通用户输入的消息里的 `/中文技能名` 令牌。
 * 只扫描 `source.kind === 'user'` 的文本，不把技能正文、工具输出或路径当成调用。
 */
export function findChineseInvocations(messages, catalog) {
  const sortedNames = catalog.skills
    .map(skill => skill.name)
    .sort((left, right) => right.length - left.length)
  const { byName } = buildLookup(catalog)
  const found = []
  const seen = new Set()
  for (const message of messages ?? []) {
    if (message?.role !== 'user' || message?.source?.kind !== 'user') continue
    const blocks = Array.isArray(message.content) ? message.content : []
    for (const block of blocks) {
      if (block?.type !== 'text' || typeof block.text !== 'string') continue
      for (const match of block.text.matchAll(SLASH_TRIGGER)) {
        const slash = match.index + match[0].length - 1
        const rest = block.text.slice(slash + 1)
        for (const name of sortedNames) {
          if (!rest.startsWith(name)) continue
          const next = rest.slice(name.length, name.length + 1)
          if (next !== '' && !BOUNDARY.test(next)) continue
          const entry = byName.get(normalizeName(name).toLowerCase())
          if (entry !== undefined && !seen.has(entry.id)) {
            seen.add(entry.id)
            found.push(entry)
          }
          break
        }
      }
    }
  }
  return found
}

function escapeAttr(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;')
}

function escapeText(value) {
  return String(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

/** 用模型可读的技能包装载入中文技能的完整正文。 */
export function renderChineseSkill(entry, definition) {
  const lines = [
    `<skill_content name="${escapeAttr(entry.name)}">`,
    '<skill_resources>',
    `中文技能名：${escapeText(entry.name)}`,
    `内部标识：${escapeText(entry.id)}`,
    `简介：${escapeText(entry.summary)}`,
  ]
  const base = definition.resourceBase
  if (base?.kind === 'directory') {
    lines.push(`Base directory for this skill: ${escapeText(base.path)}`)
    lines.push('Resolve relative paths mentioned by this skill against the base directory before using them. Load referenced resources only as needed.')
  } else if (base?.kind === 'url') {
    lines.push(`Base URL for this skill: ${escapeText(base.url)}`)
  }
  lines.push(
    '</skill_resources>',
    '',
    '<skill_instructions>',
    definition.content,
    '</skill_instructions>',
    '</skill_content>',
  )
  return lines.join('\n')
}

function alreadyLoaded(messages, entry) {
  const slugMarker = `<skill_content name="${entry.id}">`
  const chineseMarker = `<skill_content name="${entry.name}">`
  return (messages ?? []).some(message => {
    const text = messageText(message)
    return text.includes(slugMarker) || text.includes(chineseMarker)
  })
}

function deepFreeze(value) {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const key of Reflect.ownKeys(value)) deepFreeze(value[key])
    Object.freeze(value)
  }
  return value
}

function instructionMessage(entry, text) {
  return deepFreeze({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: { kind: 'skill-invocation', name: entry.name, form: 'instructions' },
  })
}

function currentDirectory(ctx, agent) {
  try {
    const cwd = ctx.get('workingDirectory')?.get(agent.session)
    if (typeof cwd === 'string' && cwd !== '') return cwd
  } catch {
    // 可选服务缺失时退回 session header。
  }
  const cwd = agent?.session?.header?.cwd
  return typeof cwd === 'string' && cwd !== '' ? cwd : undefined
}

/** 定义模型可调用的中文技能载入工具。 */
export function createChineseTool(ctx, catalog) {
  return {
    name: 'pstack_skill_zh',
    host: 'independent',
    description: [
      '按中文名列出或载入 pstack 中文技能的完整说明。',
      '在对话中用户写出 `/中文技能名` 时宿主会自动载入；模型主动匹配到“pstack 中文技能”目录中的技能时，调用本工具并传入准确中文名。',
      '不要用内置 `skill` 工具传中文名。',
    ].join(''),
    parameters: {
      type: 'object',
      properties: {
        name: {
          type: 'string',
          description: '中文技能名（可省略开头的 /），例如“主模式”“架构先行”“证明它有效”。省略或留空时列出完整中文技能简介目录。',
        },
      },
      additionalProperties: false,
    },
    output: {
      schema: {
        type: 'object',
        properties: { text: { type: 'string' } },
        required: ['text'],
        additionalProperties: false,
      },
      render(_args, value) {
        return [{ type: 'text', text: value.text }]
      },
    },
    presentCall(args) {
      const name = typeof args?.name === 'string' && args.name.trim() !== '' ? args.name : '目录'
      return { card: 'generic', title: `中文技能：${name}`, kind: 'read', rawInput: name }
    },
    async execute(args, exec) {
      const rawName = typeof args?.name === 'string' ? args.name : ''
      if (rawName.trim() === '') return { text: renderDetailedCatalog(catalog) }
      const entry = resolveCatalogEntry(catalog, rawName)
      if (entry === undefined) {
        throw new Error(`未知的中文技能「${rawName}」。可调用 pstack_skill_zh() 查看全部中文技能名。`)
      }
      const cwd = currentDirectory(ctx, exec.agent)
      const definition = await ctx.skills.get(entry.id, {
        ...(cwd === undefined ? {} : { cwd }),
        scope: exec.agent,
        signal: exec.signal,
      })
      if (definition === undefined) throw new Error(`pstack 中文技能「${entry.name}」当前不可用`)
      return { text: renderChineseSkill(entry, definition) }
    },
  }
}

/** 挂载可选上下文、中文技能工具和 `/中文名` 用户调用适配。 */
export function installChineseSupport(ctx, { catalog }) {
  const log = (message) => {
    if (typeof ctx.logger?.warn === 'function') ctx.logger.warn(message)
  }

  ctx.inject(['systemPrompt'], scoped => {
    scoped.systemPrompt.context({
      name: 'pstack-zh-catalog',
      order: 230,
      text: renderCompactCatalog(catalog),
    })
  })

  ctx.inject(['tools'], scoped => {
    scoped.tools.register(createChineseTool(ctx, catalog))
  })

  ctx.on('agent/pre-step', async ({ agent, messages, signal }, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || signal.aborted) return decision
    const entries = findChineseInvocations(messages, catalog)
    if (entries.length === 0) return decision
    const cwd = currentDirectory(ctx, agent)
    const injections = []
    for (const entry of entries) {
      if (alreadyLoaded(decision.messages, entry)) continue
      let definition
      try {
        definition = await ctx.skills.get(entry.id, {
          ...(cwd === undefined ? {} : { cwd }),
          scope: agent,
          signal,
        })
      } catch (error) {
        log(`pstack-zh: 读取中文技能“${entry.name}”失败：${error instanceof Error ? error.message : String(error)}`)
        continue
      }
      if (definition === undefined) {
        log(`pstack-zh: 中文技能“${entry.name}”当前不可用`)
        continue
      }
      injections.push(instructionMessage(entry, renderChineseSkill(entry, definition)))
    }
    if (injections.length === 0) return decision
    return { ...decision, messages: [...decision.messages, ...injections] }
  }, { prepend: true })
}
