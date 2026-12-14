/**
 * Per-session sticky pstack mode.
 *
 * The toggle is derived from the `command/run` events DSH already logs for
 * `/pstack-mode`, so resume and fork recover it without appending a new event
 * type.
 */

import { randomUUID } from 'node:crypto'

const COMMAND_NAME = 'pstack-mode'
const SKILL_NAME = 'poteto-mode'

/** Parse the command's grammar. Empty input reports status. */
export function parseModeArgument(rawInput) {
  const argument = String(rawInput ?? '').trim().toLowerCase()
  if (argument === '') return 'status'
  if (argument === 'on' || argument === '开' || argument === '开启') return 'on'
  if (argument === 'off' || argument === '关' || argument === '关闭') return 'off'
  if (argument === 'status' || argument === '状态') return 'status'
  return undefined
}

/** Resolve the last on/off toggle recorded in the session log. */
export function readModeState(session) {
  const last = session?.seq
  if (typeof last !== 'number') return 'off'
  for (let seq = last - 1; seq >= 0; seq -= 1) {
    const event = session.eventAt(seq)
    if (event?.type !== 'command/run' || event.data?.name !== COMMAND_NAME) continue
    const argument = parseModeArgument(event.data.args)
    if (argument === 'on') return 'on'
    if (argument === 'off') return 'off'
  }
  return 'off'
}

function messageText(message) {
  const blocks = Array.isArray(message?.content) ? message.content : []
  return blocks
    .filter(block => block?.type === 'text' && typeof block.text === 'string')
    .map(block => block.text)
    .join('\n')
}

function alreadyLoaded(decision) {
  return decision.messages.some(message => {
    const text = messageText(message)
    return text.includes(`<skill_content name="${SKILL_NAME}">`) || text.includes('<skill_content name="主模式">')
  })
}

/**
 * Build the reminder appended at the first step of a turn.
 * @param {{ root: string, routes: string }} options
 */
export function renderReminder({ root, routes }) {
  return [
    '本会话的 pstack 主模式已开启。',
    '',
    `处理本轮任务前应用主模式的规则。如果本对话还没有它的正文，先用 \`pstack_skill_zh(name="主模式")\` 载入；不可用时读取 \`${root}/skills/${SKILL_NAME}/SKILL.md\`。把任务匹配到一个 playbook，把步骤写入当前可用的任务工具（启用 timeline 时用 \`timeline_tree\` 建树、\`timeline_tasks\` 更新；没有时用其他可用待办工具或在回复里维护步骤），然后照做。普通闲聊可以跳过，但要说明本轮没有套用主模式。`,
    '',
    `直接从磁盘读取正文不会带上本插件注入的 DSH 标头，因此每个会话先读一次 \`${root}/docs/harness/dsh.md\`。速记：\`Task\` → \`subagent\`（没有 cwd 参数，委派深度上限以当前会话为准）；\`Shell\` → \`bash\`（Windows 会话为 \`pwsh\`）；\`Read\`/\`Write\`/\`Edit\`/\`Grep\`/\`Glob\` → 小写工具名；\`AskQuestion\` → \`ask_user_question\`；待办清单不再使用不存在的 \`todo_write\`，改用 \`timeline_tree\`/\`timeline_tasks\` 或当前可用任务工具。`,
    '',
    routes,
  ].join('\n')
}

function createUserMessage(text) {
  return Object.freeze({
    id: randomUUID(),
    role: 'user',
    content: [{ type: 'text', text }],
    source: {
      kind: COMMAND_NAME,
      form: 'snapshot',
      sections: [{ name: COMMAND_NAME, text }],
    },
  })
}

/**
 * Register the command and the per-turn reminder.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 * @param {{ root: string, routes: (cwd?: string) => string }} options
 */
export function installMode(ctx, { root, routes }) {
  ctx.inject(['commands'], scoped => {
    scoped.commands.register({
      name: COMMAND_NAME,
      description: '让 pstack 主模式在本会话每轮生效（支持 on/off/status 或 开/关/状态）',
      input: { hint: 'on | off | status（也支持 开 | 关 | 状态）' },
      handler: ({ agent, rawInput }) => {
        const argument = parseModeArgument(rawInput)
        if (argument === undefined) {
          return { kind: 'error', text: '用法：/pstack-mode on | off | status，也可写 开 | 关 | 状态' }
        }
        if (argument === 'status') {
          return { kind: 'success', text: `本会话的 pstack 主模式当前为：${readModeState(agent.session) === 'on' ? '开启' : '关闭'}。` }
        }
        if (argument === 'on') {
          return {
            kind: 'success',
            text: '本会话的 pstack 主模式已开启。每个新回合开始时会附一条简短提醒。运行 /pstack-mode off 关闭。',
          }
        }
        return { kind: 'success', text: '本会话的 pstack 主模式已关闭。' }
      },
    })
  })

  ctx.on('agent/pre-step', async ({ agent, step, signal }, next) => {
    const decision = await next()
    if (decision.kind === 'reject' || signal.aborted) return decision
    if (step !== 1) return decision
    if (readModeState(agent.session) !== 'on') return decision
    if (alreadyLoaded(decision)) return decision
    let cwd
    try {
      cwd = ctx.get('workingDirectory')?.get(agent.session)
    } catch {
      cwd = undefined
    }
    cwd ??= agent.session?.header?.cwd
    const text = renderReminder({ root, routes: routes(cwd) })
    return {
      ...decision,
      messages: [...decision.messages, createUserMessage(text)],
    }
  }, { prepend: true })
}
