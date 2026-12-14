# PStack 中文工坊 · DeepSeek Harness 插件

> 公开名称：**PStack 中文工坊**　·　npm 包名与 GitHub 仓库名：`dsh-pstack-zh`　·　社区非官方移植

**PStack 中文工坊**把 Lauren Tan（poteto）的 [pstack](https://github.com/cursor/plugins/tree/main/pstack) 工程方法带进 DeepSeek Harness。插件提供 **61 个中文技能名、22 个 playbook、24 条原则、中文载入工具、会话级主模式、带图标的中文技能页面和中文 `/` 菜单**。上游技能正文保留英文；中文名、中文简介和 `/中文名` 调用由本插件适配。

> 非官方移植。原始方法和文字来自 poteto；DSH 适配层基于 [alvingao/pstack-dsh](https://github.com/alvingao/pstack-dsh)（MIT），本插件在其上增加中文技能层并移除高风险测试语料。来源与许可见 [NOTICE.md](NOTICE.md) 与 [LICENSE](LICENSE)。

公开仓库的命名、脱敏范围、截图白名单与发布步骤写在 [AGENTS.md](AGENTS.md) 和 [docs/发布与脱敏规则.md](docs/发布与脱敏规则.md)。提交或发布前必须运行 `node scripts/check-public-release.mjs`。

## 立即使用

打开 **左侧栏的「中文技能」**。主页面集中展示 61 个带分组图标的技能卡片，可按中文名、说明或内部标识搜索，也可按分组筛选。点击任意卡片会复制 `/中文名 ` 到剪贴板，并显示“已复制”的反馈；粘贴到输入框即可使用。

![PStack 中文工坊主页面（深色主题）](docs/screenshots/dsh-pstack-zh-dark.png)

深色与浅色主题均采用宿主 `--dsw-alias-*` token；浅色主题截图见 [docs/screenshots/dsh-pstack-zh-light.png](docs/screenshots/dsh-pstack-zh-light.png)。公开截图已裁剪，只保留插件自己的主页面内容，不含侧栏会话、工作区或系统窗口信息。

在输入框键入 `/`，菜单会优先显示中文技能候选及分组图标。选择候选后会在草稿中插入 `/中文名 `；提交时插件再把对应技能正文注入本轮。

先看当前技能目录（模型自动看到的中文名）：

```text
/使用向导 我不知道该用哪个技能，想排查一个偶发 bug
```

直接启动主流程：

```text
/主模式 修复重试后重复输出的问题。先复现，再修根因并验证。
```

在会话里保持主模式：

```text
/pstack-mode on
/pstack-mode status
/pstack-mode off
```

`/pstack-mode` 也接受 `开`、`关`、`状态`。它是 DSH 的 ASCII 命令；技能名和模型载入工具均支持中文名。

### 为什么有 `pstack_skill_zh`？

DSH 0.3.0-rc.2 的 `skills` 和 `commands` 注册表只接受 ASCII kebab-case 标识，原生命令解析器也只识别 ASCII。因此不能把中文直接写进技能注册表的 `name` 字段。本插件这样解决：

- 在系统上下文和维护好的中文目录里展示 **61 个中文技能名**；
- 用户输入 `/主模式` 等中文名时，插件的 `agent/pre-step` 适配器把对应技能正文注入当前回合；
- 模型主动匹配到技能时，调用 `pstack_skill_zh(name="架构先行")` 载入完整说明；省略 `name` 会列出全部中文简介；
- **左侧栏「中文技能」** 主页面与 **`/` 中文候选** 由本插件的 Web Client 半边提供，内嵌与 `lib/catalog.zh.json` 同源的目录；
- 内置 DSH 技能注册表仍保留原始 ASCII 标识作为内部引用，但模型目录与内置用户技能源都隐藏这些英文条目，避免中英文重复。`/pstack-mode` 是独立的原生命令，仍可用 ASCII 命令名调用。

所以模型用 `pstack_skill_zh`，用户用 `/中文名`；不需要记英文名。

## 中文技能目录

**入口与配置**：主模式、使用向导、模型配置、复述确认、深化提示词、行家重述、说人话

**理解与进度**：原理解释、缘由追溯、工作回顾、通俗教学、进展速报、视频速报

**设计与审查**：架构先行、多方案竞技、并行分片、对抗审查、影响范围、自主定流程

**构建与清理**：测试驱动、TypeScript最佳实践、注释审查、去AI腔、技术写作、性能数字核查、代码清理

**验证与交付**：决策日志、创建应用验证、维护应用验证、创建形式验证、维护形式验证、状态图

**定制与复盘**：生成个人模式、复盘沉淀、纠错固化、清理说明冗余、机器人控制界面

**原则**：懒惰协议、基础思维、第一性重设、质疑前提、先减后加、减轻阅读负担、面向终态执行、体验优先、穷尽设计空间、造杠杆、领域建模、边界纪律、类型纪律、操作幂等、迁移后删旧接口、先分离再串行、证明它有效、修复根因、可验证单元、测行为不测实现、解释数字、守护上下文、不阻塞于人类、教训变结构

每个技能的中文简介与内部标识见 [lib/catalog.zh.json](lib/catalog.zh.json)；模型也可以通过 `pstack_skill_zh()` 查看同一目录。

## 工作流

1. `/使用向导` 或 `pstack_skill_zh()` 查目录。
2. `/主模式 <目标 + 可验证的完成条件>` 启动一次任务；主模式会匹配 22 个 playbook 之一并把步骤写入当前会话可用的任务工具。
3. 任务匹配时，模型用 `pstack_skill_zh(name="…")` 载入对应技能；用户也可以直接调用单个技能，例如 `/架构先行`、`/对抗审查`、`/测试驱动`、`/证明它有效`。
4. 需要持续生效时，运行 `/pstack-mode on`。每轮只追加一条简短提醒，不会重复注入整份主模式正文。

常用入口：

| 场景 | 中文调用 |
| --- | --- |
| 开始需要严谨度的任务 | `/主模式` + 目标 + 完成检查 |
| 不知道用哪个技能 | `/使用向导` |
| 配置模型与角色 | `/模型配置` |
| 看懂代码与历史 | `/原理解释`、`/缘由追溯`、`/通俗教学`、`/工作回顾` |
| 设计与发布前审查 | `/架构先行`、`/多方案竞技`、`/对抗审查`、`/影响范围` |
| 修复与验证 | `/测试驱动`、`/性能数字核查`、`/创建应用验证`、`/决策日志` |
| 清理文字与注释 | `/去AI腔`、`/技术写作`、`/注释审查`、`/代码清理` |

## 模型路由与 DSH 适配

本插件在多处技能正文前注入最新 DSH 映射。要点：

- 子代理用 `subagent`（可用时也可用 `subagent_fork`）。没有 Cursor 的 `subagent_type`、`readonly`、`environment` 或云端代理字段；隔离用独立 `git worktree`。
- 文件与命令工具为 `read`、`write`、`edit`、`apply_patch`、`grep`、`glob`、`bash`（Windows 会话 `pwsh`）。
- 待办优先用当前 DSH 的 `timeline_tree` / `timeline_tasks`（本插件加载时若存在即可用）；没有时用其他可用任务工具或在回复里维护简短步骤。不要调用不存在的 `todo_write`。
- Cursor 模型 slug 无效。`/模型配置` 会调用当前环境的模型发现工具，把角色路由写入项目 `.dsh/pstack-models.json` 或用户级 `~/.dsh/pstack-models.json`；`inherit-parent` 表示继承父会话。
- Cursor 专属能力（Automations、Custom Modes、cloud agents、Bugbot、`/loop`）按映射降级或输出 `Skipped on DSH: <step>. <reason>.` 后继续。会话级模式用 `/pstack-mode`，持续任务用 `create_goal` 等当前 DSH 能力。

完整映射见 [docs/harness/dsh.md](docs/harness/dsh.md)。它是基于上游 DSH 适配的说明；与宿主当前可用工具冲突时，以宿主工具列表与本插件注入的标头为准。

## 安全

本次交付对原包 643 个文件、上游 GitHub 引用和候选适配层做了静态审查。**未发现恶意后门、凭据外传、隐藏载荷或安装时自动执行代码。** 安装本插件只注册 Host 技能提供者、一个只读载入工具和上下文/命令监听器；一手运行时代码不发起网络请求、不执行子进程、不写工作区外文件。

新增的 Web Client 页面只使用内嵌目录、React 与宿主主题 token；点击卡片只调用浏览器剪贴板，不发送消息，不请求网络，不持久化用户数据。

但 pstack 是“高影响工程代理”指令包，包含有意的 Git/PR 操作和部分高权限辅助脚本：

- `statechart` 的 `--view` 是 JavaScript 模块，Lean/Lake 模式会执行本地文件；生产脚本可能下载固定工具链。**不要把不可信仓库的文件直接交给他运行。** 本插件已删除 statechart 的测试目录和其中自动 `npm install` 的测试。
- `make-bot-ui` 的上游说明含 `curl | sudo sh` 与 `0.0.0.0` 监听。本插件已改成只作参考、禁止代理执行 sudo/下载安装脚本，默认仅回环地址，并要求明确批准。
- `watch-pr` 的启动器在上游会在缺失依赖时调用 `bun install`。如不需要自动安装，请预先审查依赖或直接使用 `read`/`grep`/`gh` 完成 PR 查询。
- `poteto-mode` 等技能会推动修复、提交、PR、合并等操作。**宿主权限、沙箱、审批与用户的明确指令始终优先**；本插件在注入标头再次声明不可逆操作必须确认。

详细证据、风险分级与审计局限见 [docs/安全审查.md](docs/安全审查.md)。

## 已知边界

- 中文的是技能名、简介、调用入口与项目说明；技能正文与上游参考文档仍为英文（避免误译关键工程规则）。
- 左侧栏页面和 `/` 中文候选属于 DSH Web/Desktop 的 Client 半边，需要界面会话；headless/ACP 仍可使用 `pstack_skill_zh` 与中文命令注入。
- 模型多样性受 DSH Subagent Model selection 限制。只有一个被授权路由时，并行面板会重复同一路由，工具会揭示并避免伪造跨厂商结论。
- 会话任务工具随 profile 不同而不同；没有 timeline 时技能仍可通过其他待办工具或回复步骤运行。
- 本插件是社区移植，不代表 Cursor、DeepSeek、Lauren Tan 或 alvingao 的官方发布。

## 来源与致谢

- pstack：Lauren Tan（poteto），MIT，上游版本 0.15.51，审查基线提交 [`0a7e681e52d45436846fd182ca728e7d5b5f7435`](https://github.com/cursor/plugins/commit/0a7e681e52d45436846fd182ca728e7d5b5f7435)。上游原包不随本仓库分发；请从上游仓库获取。
- DSH 适配底座：[alvingao/pstack-dsh](https://github.com/alvingao/pstack-dsh)，提交 [`ec2cef47de8293cbea5c53ed44b2e32c215aed5d`](https://github.com/alvingao/pstack-dsh/commit/ec2cef47de8293cbea5c53ed44b2e32c215aed5d)，MIT。本插件在其上修改中文技能层、安全提示、测试与文档。
- `/deslop` 技能来自上游 DSH 适配底座；图标来自该 MIT 仓库。
- 完整许可与修改说明见 [LICENSE](LICENSE) 和 [NOTICE.md](NOTICE.md)。

## 开发与验证

```powershell
node scripts/build-client.mjs              # 修改中文目录或 client.template.js 后重新生成 client.js
node --test --test-isolation=none test/*.test.js
node scripts/check-skills.js
node scripts/audit-bundle.js
node scripts/check-public-release.mjs
```

当前实现只依赖 Node 内置模块和宿主提供的 React，没有第三方运行时依赖，也没有安装脚本。`engines.dsh` 为 `^0.3.0-rc.2`，Node `>=22`。
