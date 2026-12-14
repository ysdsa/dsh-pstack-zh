/**
 * `dsh-pstack-zh` — 把 poteto 的 pstack 工程方法论带进 DeepSeek Harness。
 *
 * 原包与 DSH 适配来自 Lauren Tan（poteto）及 alvingao/pstack-dsh（MIT）。
 * 本插件在适配层上增加中文技能名、中文调用入口和中文配置说明。
 */

import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { discoverSkills, parseFrontmatter } from './lib/skills.js'
import { renderRoutes, routesFile } from './lib/routes.js'
import { installMode } from './lib/mode.js'
import { installChineseSupport, validateCatalog } from './lib/chinese.js'

/** Cordis 插件名，用于 Loader 诊断。 */
export const name = 'pstack-zh'

/** 需要的 Host 服务；其余服务在可用时通过 ctx.inject 挂载。 */
export const inject = ['skills']

const PROVIDER = 'pstack-zh'

function loadCatalog() {
  const path = new URL('./lib/catalog.zh.json', import.meta.url)
  return validateCatalog(JSON.parse(readFileSync(path, 'utf8')))
}

function renderHeader(root) {
  return [
    `> **pstack 中文版 on DeepSeek Harness。** pstack 根目录：\`${root}\`。方法论来自 [Lauren Tan（poteto）的 pstack](https://github.com/cursor/plugins/tree/main/pstack)，DSH 适配基于 [alvingao/pstack-dsh](https://github.com/alvingao/pstack-dsh)。完整工具映射见 \`${root}/docs/harness/dsh.md\`。`,
    '>',
    '> - 中文入口：用户可在消息的空白后写 `/主模式 <任务>` 或另一条中文技能名；模型主动使用时调用 `pstack_skill_zh(name="主模式")` 载入完整说明。英文正文提到的技能名可对照系统上下文的“pstack 中文技能”目录。',
    '> - 英文正文里的 `/poteto-mode`、`/architect`、`/principle-*` 等只是上游技能名或旧斜杠名称；DSH 插件已从内置技能目录隐藏这些英文技能项。向用户给出的调用示例一律用对应的中文名（例如 `/主模式`、`/架构先行`、`/懒惰协议`），或由模型调用 `pstack_skill_zh`。只有 `/pstack-mode` 是仍保留的 ASCII 模式命令。',
    '> - Tools: `Task` 或子代理 → `subagent`（另可用 `subagent_fork`）；`Shell` → `bash`（Windows 会话用 `pwsh`）；`Read` → `read`；`Write` → `write`；`Edit` → `edit`；`Grep` → `grep`；`Glob` → `glob`；`AskQuestion` → `ask_user_question`。',
    '> - 待办清单：使用当前会话可用的任务工具。启用 timeline 的 DSH 中用 `timeline_tree` 建树、`timeline_tasks` 更新叶子；没有这些工具时改用其他可用的待办工具，或把简短步骤留在回复里。`todo_write` 在 DSH 0.3.0-rc.2 中不存在。',
    '> - Cursor model slugs are not DSH routes. Use the role routes below and pass `provider`, `model`, `reasoning_effort` together on `subagent`; omit all three for `inherit-parent`.',
    '> - DSH substitutes: `/deslop` ships here as the “代码清理” skill; non-trivial PRs use `opening-a-pr.md` root-led pre-PR adversarial review in place of Bugbot; project `verify-*` skills replace cursor-team-kit UI/CLI control. Remaining Cursor-only steps (Automations, Custom Modes, cloud agents, `/loop`) are skipped: reply `Skipped on DSH: <step>. <reason>.` and continue. For persistent mode use `/pstack-mode on`; for loops use `create_goal`.',
    '> - 安全：宿主权限、沙箱和审批规则始终优先于技能正文。不可逆操作（force-push、部署、删除数据、对外发消息）必须先按宿主规则确认。不要在未审查时执行网络安装脚本，也不要用不可信的 `--view` 或 Lean/Lake 文件运行 statechart；`make-bot-ui` 与 `statechart` 的高风险段落只作参考。',
    '> - DSH session logs are zstd-compressed under `~/.dsh/sessions/`. When a step needs a transcript you cannot read, say it was skipped.',
  ].join('\n')
}

/** Build the provider registered on `ctx.skills`. */
function createProvider(root, catalog) {
  const { candidates, warnings } = discoverSkills(root)
  const byName = new Map(candidates.map(candidate => [candidate.name, candidate]))
  const catalogIds = new Set(catalog.skills.map(skill => skill.id))
  for (const candidate of candidates) {
    if (!catalogIds.has(candidate.name)) {
      warnings.push(`pstack-zh: 技能 ${candidate.name} 没有中文目录条目，模型只能通过 ASCII 标识访问`)
    }
  }
  for (const entry of catalog.skills) {
    if (!byName.has(entry.id)) warnings.push(`pstack-zh: 中文目录条目 ${entry.name} 找不到 ${entry.id}`)
  }
  const header = renderHeader(root)
  const hiddenEnglishCatalog = definition => ({
    ...definition,
    invocation: { modelInvocable: false, userInvocable: false },
  })

  const provider = {
    name: PROVIDER,
    list: () => Promise.resolve(candidates.map(({ directory, file, ...candidate }) => hiddenEnglishCatalog(candidate))),
    async get(candidate, options) {
      const known = byName.get(candidate.name) ?? candidate
      const { data, body } = parseFrontmatter(readFileSync(known.file, 'utf8'))
      return hiddenEnglishCatalog({
        name: typeof data.name === 'string' ? data.name : known.name,
        description: typeof data.description === 'string' ? data.description : known.description,
        invocation: known.invocation,
        provider: PROVIDER,
        source: 'bundled',
        resourceBase: { kind: 'directory', path: known.directory },
        content: `${header}\n\n${renderRoutes(routesFile(options?.cwd))}\n\n${body.trimStart()}`,
      })
    },
  }
  return { provider, warnings }
}

/**
 * Mount the pstack skill provider, the sticky mode toggle, and the Chinese-name
 * support layer.
 * @param {import('@deepseek-ai/cordis').Context} ctx
 */
export function apply(ctx) {
  const root = fileURLToPath(new URL('.', import.meta.url)).replace(/[\\/]$/, '')
  const catalog = loadCatalog()
  const { provider, warnings } = createProvider(root, catalog)
  for (const warning of warnings) {
    if (typeof ctx.logger?.warn === 'function') ctx.logger.warn(warning)
    else console.warn(warning)
  }
  ctx.skills.registerProvider(() => provider)
  installMode(ctx, { root, routes: cwd => renderRoutes(routesFile(cwd)) })
  installChineseSupport(ctx, { catalog })
}
