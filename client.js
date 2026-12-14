window.__ModuleLoader__.load({
  id: 'dsh-pstack-zh',
  factory(require) {
    const React = require('react')
    const h = React.createElement
    const { useEffect, useMemo, useRef, useState } = React

    const NS = 'pstackZh'
    const PANEL_ID = 'pstack-zh'
    const PLAYBOOK_COUNT = 22
    const CATALOG_SHA256 = '3e8b4d157ba9906169f7f278cf4723018eae9b651ecaf6c89efd2812942f3cf3'
    const CATALOG = {"version":1,"groups":["入口与配置","理解与进度","设计与审查","构建与清理","验证与交付","定制与复盘","原则"],"skills":[{"id":"poteto-mode","name":"主模式","group":"入口与配置","summary":"pstack 的中文主入口：复述目标、选择剧本、分派子代理并用真实产物验证结果。"},{"id":"poteto-help","name":"使用向导","group":"入口与配置","summary":"不知道用哪个技能或剧本时，按问题给出最少的说明、来源和可直接发送的提示词。"},{"id":"setup-pstack","name":"模型配置","group":"入口与配置","summary":"检测当前会话可用的模型路由与推理档位，配置各角色的模型选择。"},{"id":"in-your-own-words","name":"复述确认","group":"入口与配置","summary":"在动手前用自己的话复述目标和问题，确认没有理解偏。"},{"id":"sharpen","name":"深化提示词","group":"入口与配置","summary":"把提示词改深而不是改大，补上目标、原始材料、方法、外部证据和可判定的验收。"},{"id":"reframe","name":"行家重述","group":"入口与配置","summary":"用专业而准确的领域词汇重新描述问题，帮助找到正确的做法。"},{"id":"bro","name":"说人话","group":"入口与配置","summary":"把上一条技术回复改成更短、更直白的人话，保留关键结论。"},{"id":"how","name":"原理解释","group":"理解与进度","summary":"只读解释一个子系统如何工作、关键类型、所有权、分层和易错处。"},{"id":"why","name":"缘由追溯","group":"理解与进度","summary":"从提交、PR 讨论与后续变更追溯设计缘由，区分记录、作者原话和自己的推断。"},{"id":"recall","name":"工作回顾","group":"理解与进度","summary":"从当前工作区的会话与项目记录重建最近的上下文简报。"},{"id":"teach","name":"通俗教学","group":"理解与进度","summary":"结合原理解释与历史缘由，用循序渐进的讲解真正教会你这处改动。"},{"id":"ketchup","name":"进展速报","group":"理解与进度","summary":"用大白话和小图汇报上次发言以来的变化，以及所有仍在等你决定的事项。"},{"id":"ketchup-video","name":"视频速报","group":"理解与进度","summary":"把进展速报做成带字幕的短视频；待决定事项仍用文字列出。"},{"id":"architect","name":"架构先行","group":"设计与审查","summary":"在写代码前定义类型、签名和模块边界，比较两种不同的结构并择优。"},{"id":"arena","name":"多方案竞技","group":"设计与审查","summary":"让多个候选在独立目录并行完成同一任务，按评分表择优并取长补短。"},{"id":"swarm","name":"并行分片","group":"设计与审查","summary":"把独立切片、覆盖矩阵或竞速交给多个并行工作者，汇总一份带证据的报告。"},{"id":"interrogate","name":"对抗审查","group":"设计与审查","summary":"让多名对抗审查者尝试打破真实改动，只保留可复现且违背意图的发现。"},{"id":"blast-radius","name":"影响范围","group":"设计与审查","summary":"评估一个小改动可能破坏的隐藏依赖，并给出最便宜的合并前检查。"},{"id":"figure-it-out","name":"自主定流程","group":"设计与审查","summary":"没有现成剧本时，先设计可审计的阶段、验证门禁与回退路径，再执行。"},{"id":"tdd","name":"测试驱动","group":"构建与清理","summary":"存在便宜本地测试路径时，先写会因正确原因失败的测试，再做最小修复。"},{"id":"typescript-best-practices","name":"TypeScript最佳实践","group":"构建与清理","summary":"类型系统纪律的具体写法，覆盖判别联合、边界收窄、穷尽检查和真实路径测试。"},{"id":"no-comments","name":"注释审查","group":"构建与清理","summary":"用严格的只读审查清除叙述性注释，并把真正的外部约束固化为代码或测试。"},{"id":"unslop","name":"去AI腔","group":"构建与清理","summary":"清除文字中的套话、空话与 AI 腔，保留原意、语气和必要信息。"},{"id":"technical-writing","name":"技术写作","group":"构建与清理","summary":"按 Diátaxis、开发者风格与明确性规则写文档、RFC、PR 描述和提交信息。"},{"id":"benchmark-checklist","name":"性能数字核查","group":"构建与清理","summary":"报告任何性能数字前检查限制因素、调优、误差、重复性和端到端意义。"},{"id":"deslop","name":"代码清理","group":"构建与清理","summary":"清理 diff 中多余的注释、防御式废话、死代码与无依据的兼容路径。"},{"id":"show-me-your-work","name":"决策日志","group":"验证与交付","summary":"为长时或多阶段任务维护可审查的决策日志，并在交付前复核。"},{"id":"create-verification-skill","name":"创建应用验证","group":"验证与交付","summary":"从仓库生成能启动、驱动真实应用并留下证据的项目验证技能。"},{"id":"maintain-verification-skill","name":"维护应用验证","group":"验证与交付","summary":"在应用变化后维护验证技能的功能地图，只修验证侧并如实报告回归。"},{"id":"create-formal-verification-skill","name":"创建形式验证","group":"验证与交付","summary":"为难以测试的关键性质选择模型检查或证明工具，并生成项目级形式验证技能。"},{"id":"maintain-formal-verification-skill","name":"维护形式验证","group":"验证与交付","summary":"代码变化后更新形式化模型与证明，区分验证漂移、承诺变化和真实缺陷。"},{"id":"statechart","name":"状态图","group":"验证与交付","summary":"用 TLA+ 模型检查或 Lean 4 证明提取生成状态图、依赖图与可核查报告；运行脚本前先读安全提示。"},{"id":"automate-me","name":"生成个人模式","group":"定制与复盘","summary":"从近期真实工作记录里提炼可复用的偏好，生成个人模式技能。"},{"id":"reflect","name":"复盘沉淀","group":"定制与复盘","summary":"从刚结束的任务中提取能改变未来行为的经验，经你批准后更新技能。"},{"id":"correct","name":"纠错固化","group":"定制与复盘","summary":"把反复出现的纠错固化为更高层的防错结构，并证明检查能抓住旧错误。"},{"id":"no-prose","name":"清理说明冗余","group":"定制与复盘","summary":"审计面向代理的说明文字，用代码或测试替代可执行规则，删除无效冗余。"},{"id":"make-bot-ui","name":"机器人控制界面","group":"定制与复盘","summary":"为 webhook 机器人搭建最小控制界面与服务器端凭据流程；高风险安装段须经明确授权。"},{"id":"principle-laziness-protocol","name":"懒惰协议","group":"原则","summary":"重构或想加抽象时，先找能删除或内联的部分，用最小改动解决问题。"},{"id":"principle-foundational-thinking","name":"基础思维","group":"原则","summary":"写逻辑前先定核心类型、数据结构与访问模式，把基础工作提前。"},{"id":"principle-redesign-from-first-principles","name":"第一性重设","group":"原则","summary":"把新需求当作从第一天就存在的假设，重新推演类型、文档与结构。"},{"id":"principle-attack-the-premise","name":"质疑前提","group":"原则","summary":"多个共享同一前提的修复都失败时，先验证那句前提本身。"},{"id":"principle-subtract-before-you-add","name":"先减后加","group":"原则","summary":"新增或重构前先删死代码与多余机制，在更简单的基础上构建。"},{"id":"principle-minimize-reader-load","name":"减轻阅读负担","group":"原则","summary":"减少从问题到答案的层数和隐藏状态，折叠无意义包装，缩小可变范围。"},{"id":"principle-outcome-oriented-execution","name":"面向终态执行","group":"原则","summary":"有计划的重写或迁移直奔目标架构，不保留一次性的兼容状态。"},{"id":"principle-experience-first","name":"体验优先","group":"原则","summary":"产品与范围取舍时优先用户愉悦，少而精胜过多而糙。"},{"id":"principle-exhaust-the-design-space","name":"穷尽设计空间","group":"原则","summary":"没有先例的交互或架构决定，先做两三个竞争原型再比较。"},{"id":"principle-build-the-lever","name":"造杠杆","group":"原则","summary":"非平凡工作要先造可重跑的工具、脚本或检查，而不是只手工作业。"},{"id":"principle-model-the-domain","name":"领域建模","group":"原则","summary":"用状态机、类型、注册表或归约器承载领域规则，替代散落的条件分支。"},{"id":"principle-boundary-discipline","name":"边界纪律","group":"原则","summary":"只在系统边界校验和转换外部数据，内部信任类型，业务逻辑保持纯函数。"},{"id":"principle-type-system-discipline","name":"类型纪律","group":"原则","summary":"让非法状态不可表示，给原始类型加品牌，从权威 schema 派生类型。"},{"id":"principle-make-operations-idempotent","name":"操作幂等","group":"原则","summary":"面对崩溃、重启和重试的命令或循环，无论运行几次都应收敛到正确状态。"},{"id":"principle-migrate-callers-then-delete-legacy-apis","name":"迁移后删旧接口","group":"原则","summary":"引入新的内部 API 时，同一波迁移全部调用者并删除旧接口。"},{"id":"principle-separate-before-serializing-shared-state","name":"先分离再串行","group":"原则","summary":"并发执行者可能写同一份状态时，先给各自独立副本，再考虑锁或串行化。"},{"id":"principle-prove-it-works","name":"证明它有效","group":"原则","summary":"宣布完成前直接运行功能、读回真实值、审查 diff；能编译不算成功。"},{"id":"principle-fix-root-causes","name":"修复根因","group":"原则","summary":"把症状追到系统第一次做错事的位置，不在错误状态上继续加 guard。"},{"id":"principle-sequence-verifiable-units","name":"可验证单元","group":"原则","summary":"把多步工作拆成小块，每块结束在一个可检查的状态，通过后再继续。"},{"id":"principle-test-behavior-not-implementation","name":"测行为不测实现","group":"原则","summary":"测试只断言用户可观察的行为，内部实现改变时仍应通过。"},{"id":"principle-explain-the-number","name":"解释数字","group":"原则","summary":"信任或报告一个数字前，先找出它的限制因素与测量误差来源。"},{"id":"principle-guard-the-context-window","name":"守护上下文","group":"原则","summary":"把大输出、长文件和重复阅读交给子代理，只把摘要留在主线程。"},{"id":"principle-never-block-on-the-human","name":"不阻塞于人类","group":"原则","summary":"可逆的决定先做并展示结果；只在不可逆操作、产品取舍或真正死路时停下。"},{"id":"principle-encode-lessons-in-structure","name":"教训变结构","group":"原则","summary":"同一条指导出现第二次时，把它写成检查、类型或脚本，而不是更多说明。"}]}

    const GROUP_ICONS = {
      '入口与配置': 'compass',
      '理解与进度': 'book',
      '设计与审查': 'layers',
      '构建与清理': 'code',
      '验证与交付': 'badge',
      '定制与复盘': 'sliders',
      '原则': 'gem',
    }

    const GROUP_KEYS = {
      '入口与配置': 'groupEntry',
      '理解与进度': 'groupUnderstand',
      '设计与审查': 'groupDesign',
      '构建与清理': 'groupBuild',
      '验证与交付': 'groupVerify',
      '定制与复盘': 'groupCustomize',
      '原则': 'groupPrinciples',
    }

    const ICONS = {
      compass: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'M15.5 8.5l-2.1 4.9-4.9 2.1 2.1-4.9 4.9-2.1Z' }]],
      book: [
        ['path', { d: 'M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z' }],
        ['path', { d: 'M4 21.5A2.5 2.5 0 0 0 6.5 19H20' }],
      ],
      layers: [
        ['path', { d: 'M12 3 3 8l9 5 9-5-9-5Z' }],
        ['path', { d: 'm3 12 9 5 9-5' }],
        ['path', { d: 'm3 16 9 5 9-5' }],
      ],
      code: [
        ['path', { d: 'm8 8-4 4 4 4' }],
        ['path', { d: 'm16 8 4 4-4 4' }],
        ['path', { d: 'm13 5-2 14' }],
      ],
      badge: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'm8 12 2.7 2.7L16 9.2' }]],
      sliders: [
        ['path', { d: 'M4 7h9' }],
        ['path', { d: 'M17 7h3' }],
        ['path', { d: 'M4 17h3' }],
        ['path', { d: 'M11 17h9' }],
        ['circle', { cx: 15, cy: 7, r: 2 }],
        ['circle', { cx: 9, cy: 17, r: 2 }],
      ],
      gem: [
        ['path', { d: 'M6 3h12l3 6-9 12L3 9l3-6Z' }],
        ['path', { d: 'M3 9h18' }],
        ['path', { d: 'm9 3 3 6 3-6' }],
        ['path', { d: 'm9 9 3 12 3-12' }],
      ],
      search: [['circle', { cx: 11, cy: 11, r: 6.5 }], ['path', { d: 'm16 16 4.5 4.5' }]],
      close: [['path', { d: 'M6 6l12 12' }], ['path', { d: 'M18 6 6 18' }]],
      copy: [
        ['rect', { x: 9, y: 9, width: 11, height: 11, rx: 2 }],
        ['path', { d: 'M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1' }],
      ],
      check: [['circle', { cx: 12, cy: 12, r: 9 }], ['path', { d: 'm8 12 2.8 2.8L16 9.2' }]],
      info: [
        ['circle', { cx: 12, cy: 12, r: 9 }],
        ['path', { d: 'M12 11v6' }],
        ['path', { d: 'M12 7.5h.01' }],
      ],
      alert: [
        ['path', { d: 'M12 3 2.8 19h18.4L12 3Z' }],
        ['path', { d: 'M12 9v4' }],
        ['path', { d: 'M12 16.5h.01' }],
      ],
      spark: [
        ['path', { d: 'm12 3 1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z' }],
        ['path', { d: 'm19 16 .7 1.8 1.8.7-1.8.7L19 21l-.7-1.8-1.8-.7 1.8-.7L19 16Z' }],
      ],
    }

    const zh = {
      panel: '中文技能',
      kicker: 'PSTACK · DEEPSEEK HARNESS',
      title: 'PStack 中文工坊',
      intro: '61 个按中文名调用的工程技能。搜索、按分组筛选，点击卡片复制命令，再切回会话输入框粘贴并补上目标。',
      statsLabel: 'pstack 技能概览',
      skillsUnit: '个技能',
      playbooksUnit: '个剧本',
      principlesUnit: '条原则',
      groupEntry: '入口与配置',
      groupUnderstand: '理解与进度',
      groupDesign: '设计与审查',
      groupBuild: '构建与清理',
      groupVerify: '验证与交付',
      groupCustomize: '定制与复盘',
      groupPrinciples: '原则',
      searchLabel: '搜索 pstack 中文技能',
      searchPlaceholder: '搜索中文名、说明或内部标识…',
      clearSearch: '清除搜索',
      filterLabel: '按分组筛选技能',
      all: '全部',
      results: '{count} 个结果',
      resultsFor: '搜索“{query}” · {count} 个结果',
      noResultsTitle: '没有找到匹配的技能',
      noResultsHint: '试试更短的关键词，或清除当前分组筛选。',
      clearFilters: '清除搜索与筛选',
      copySkill: '复制技能命令 /{name}',
      copyHint: '点击复制',
      copiedInline: '已复制',
      copiedToast: '已复制 /{name}。切回会话输入框粘贴，再补上目标与完成条件。',
      copyFailedToast: '无法自动复制，请手动输入 /{name}。',
      howTitle: '怎么用',
      howBody: '把复制的命令粘贴到输入框，在后面写目标与可验证的完成条件。例如：',
      howExample: '/主模式 修复这个缺陷。先复现，再修根因并验证。',
      howSticky: '需要整个会话保持主模式时，发送 /pstack-mode on（也可以写 /pstack-mode 开）。',
      howBilingual: '技能名和简介是中文；技能正文保留上游英文，避免误译关键规则。',
    }

    const en = {
      panel: 'Chinese skills',
      kicker: 'PSTACK · DEEPSEEK HARNESS',
      title: 'PStack Chinese Workshop',
      intro: '61 engineering skills you can call by Chinese name. Search, filter by group, and click a card to copy its command; then switch back to the composer and add your goal.',
      statsLabel: 'pstack skill facts',
      skillsUnit: 'skills',
      playbooksUnit: 'playbooks',
      principlesUnit: 'principles',
      groupEntry: 'Entry and setup',
      groupUnderstand: 'Understand and progress',
      groupDesign: 'Design and review',
      groupBuild: 'Build and clean',
      groupVerify: 'Verify and ship',
      groupCustomize: 'Customize and reflect',
      groupPrinciples: 'Principles',
      searchLabel: 'Search pstack Chinese skills',
      searchPlaceholder: 'Search Chinese names, summaries, or internal IDs…',
      clearSearch: 'Clear search',
      filterLabel: 'Filter skills by group',
      all: 'All',
      results: '{count} results',
      resultsFor: 'Search “{query}” · {count} results',
      noResultsTitle: 'No matching skills',
      noResultsHint: 'Try a shorter term or clear the current group filter.',
      clearFilters: 'Clear search and filters',
      copySkill: 'Copy skill command /{name}',
      copyHint: 'Copy',
      copiedInline: 'Copied',
      copiedToast: 'Copied /{name}. Switch back to the conversation composer, paste it, and add your goal.',
      copyFailedToast: 'Copy failed. Type /{name} manually.',
      howTitle: 'How to use',
      howBody: 'Paste a copied command into the composer and add your goal and a checkable completion condition. For example:',
      howExample: '/主模式 Fix this defect. Reproduce it first, then fix the root cause and verify.',
      howSticky: 'To keep the main mode active for the whole session, send /pstack-mode on.',
      howBilingual: 'Skill names and summaries are Chinese; upstream skill bodies remain English to avoid mistranslating rules.',
    }

    const STYLES = `
      .pzh-page { box-sizing:border-box; container:pzh-page / inline-size; display:flex; flex-direction:column; gap:16px; width:100%; height:100%; min-width:0; margin:0; padding:28px max(24px, calc((100% - 960px) / 2)) 48px; overflow-x:hidden; overflow-y:auto; color:var(--dsw-alias-label-primary); }
      .pzh-hero { display:flex; align-items:center; gap:16px; flex-wrap:wrap; padding:18px 20px; border:0.5px solid var(--dsw-alias-border-l1); border-radius:var(--dsw-radius-xl, 16px); background:var(--dsw-alias-bg-layer-1); }
      .pzh-mark { flex:none; display:flex; width:58px; height:58px; border-radius:14px; overflow:hidden; }
      .pzh-heroCopy { display:flex; flex:1 1 320px; flex-direction:column; gap:2px; min-width:0; }
      .pzh-kicker { color:var(--dsw-alias-brand-primary); font-size:10px; line-height:14px; font-weight:600; letter-spacing:.12em; }
      .pzh-title { margin:0; font-size:24px; line-height:31px; font-weight:600; letter-spacing:-.01em; overflow-wrap:anywhere; }
      .pzh-intro { margin:2px 0 0; color:var(--dsw-alias-label-secondary); font-size:13px; line-height:20px; }
      .pzh-stats { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
      .pzh-stat { display:inline-flex; align-items:baseline; gap:3px; padding:5px 9px; border:0.5px solid var(--dsw-alias-border-l1); border-radius:999px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-size:11.5px; line-height:16px; white-space:nowrap; }
      .pzh-stat strong { color:var(--dsw-alias-label-primary); font-size:13px; font-weight:600; font-variant-numeric:tabular-nums; }
      .pzh-toolbar { display:flex; flex-wrap:wrap; align-items:center; gap:10px 12px; }
      .pzh-search { position:relative; display:flex; flex:1 1 260px; align-items:center; min-width:180px; }
      .pzh-searchIcon { position:absolute; left:11px; display:inline-flex; color:var(--dsw-alias-label-tertiary); pointer-events:none; }
      .pzh-searchInput { box-sizing:border-box; width:100%; height:36px; padding:0 36px 0 34px; border:0.5px solid var(--dsw-alias-border-l2); border-radius:10px; background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; font-size:13px; line-height:20px; outline:none; appearance:none; }
      .pzh-searchInput::placeholder { color:var(--dsw-alias-label-secondary); opacity:1; }
      .pzh-searchInput::-webkit-search-cancel-button { display:none; }
      .pzh-searchInput:focus { border-color:var(--dsw-alias-brand-primary); box-shadow:0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 18%, transparent); }
      .pzh-clearSearch { position:absolute; right:7px; display:inline-flex; align-items:center; justify-content:center; width:24px; height:24px; padding:0; border:0; border-radius:6px; background:transparent; color:var(--dsw-alias-label-secondary); cursor:pointer; }
      .pzh-clearSearch:hover { background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); }
      .pzh-count { color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; white-space:nowrap; }
      .pzh-chips { display:flex; flex-wrap:wrap; align-items:center; gap:6px; }
      .pzh-chip { display:inline-flex; align-items:center; gap:5px; padding:5px 10px; border:0.5px solid var(--dsw-alias-border-l2); border-radius:999px; background:transparent; color:var(--dsw-alias-label-secondary); font:inherit; font-size:12px; line-height:18px; cursor:pointer; transition:background-color .12s ease, border-color .12s ease, color .12s ease; }
      .pzh-chip:hover { background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); }
      .pzh-chip[aria-pressed='true'] { border-color:var(--dsw-alias-brand-primary); background:var(--dsw-alias-interactive-bg-hover); color:var(--dsw-alias-label-primary); font-weight:500; }
      .pzh-chipCount { color:var(--dsw-alias-label-secondary); font-size:11px; font-variant-numeric:tabular-nums; }
      .pzh-chip[aria-pressed='true'] .pzh-chipCount { color:var(--dsw-alias-label-secondary); }
      .pzh-grid { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); align-items:stretch; gap:10px; margin:0; padding:0; list-style:none; }
      .pzh-cardItem { display:flex; min-width:0; }
      .pzh-card { display:flex; align-items:flex-start; gap:11px; width:100%; padding:13px 13px 12px; border:0.5px solid var(--dsw-alias-border-l1); border-radius:var(--dsw-radius-lg, 12px); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-primary); font:inherit; text-align:left; cursor:pointer; appearance:none; transition:background-color .12s ease, border-color .12s ease, transform .12s ease; }
      .pzh-card:focus-visible, .pzh-chip:focus-visible, .pzh-clearSearch:focus-visible, .pzh-emptyButton:focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }
      .pzh-card:active { transform:none; }
      .pzh-cardIcon { display:inline-flex; flex:none; align-items:center; justify-content:center; width:32px; height:32px; border:0.5px solid var(--dsw-alias-border-l1); border-radius:9px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-brand-primary); }
      .pzh-cardBody { display:flex; flex:1; flex-direction:column; gap:2px; min-width:0; }
      .pzh-cardGroup { color:var(--dsw-alias-label-secondary); font-size:10.5px; line-height:15px; font-weight:500; letter-spacing:.04em; }
      .pzh-cardName { font-size:15px; line-height:21px; font-weight:600; letter-spacing:-.005em; overflow-wrap:anywhere; }
      .pzh-cardSummary { display:-webkit-box; margin-top:2px; overflow:hidden; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; overflow-wrap:anywhere; -webkit-box-orient:vertical; -webkit-line-clamp:3; }
      .pzh-cardFooter { display:flex; align-items:center; justify-content:space-between; gap:8px; min-width:0; margin-top:7px; }
      .pzh-command { max-width:100%; padding:1px 6px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; border:0.5px solid var(--dsw-alias-border-l1); border-radius:5px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-secondary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace; font-size:11px; line-height:17px; }
      .pzh-cardCopy { display:inline-flex; flex:none; align-items:center; gap:4px; color:var(--dsw-alias-label-secondary); font-size:11px; line-height:16px; transition:color .12s ease; }
      .pzh-cardCopy[data-copied='true'] { color:var(--dsw-alias-label-primary); }
      .pzh-cardCopy[data-copied='true'] svg { color:var(--dsw-alias-state-success-primary); }
      .pzh-help { display:flex; align-items:flex-start; gap:11px; padding:13px 14px; border:0.5px solid var(--dsw-alias-border-l1); border-radius:var(--dsw-radius-lg, 12px); background:var(--dsw-alias-bg-layer-1); color:var(--dsw-alias-label-secondary); }
      .pzh-helpIcon { display:inline-flex; flex:none; margin-top:1px; color:var(--dsw-alias-brand-primary); }
      .pzh-helpBody { display:flex; flex-direction:column; gap:5px; min-width:0; }
      .pzh-helpTitle { margin:0; color:var(--dsw-alias-label-primary); font-size:13px; line-height:18px; font-weight:600; }
      .pzh-helpText, .pzh-helpNote { margin:0; font-size:12px; line-height:18px; color:var(--dsw-alias-label-secondary); }
      .pzh-helpNote { color:var(--dsw-alias-label-secondary); }
      .pzh-example { align-self:flex-start; max-width:100%; box-sizing:border-box; padding:5px 8px; overflow-x:auto; border:0.5px solid var(--dsw-alias-border-l1); border-radius:6px; background:var(--dsw-alias-bg-layer-2); color:var(--dsw-alias-label-primary); font-family:ui-monospace,SFMono-Regular,Menlo,Consolas,'Liberation Mono',monospace; font-size:12px; line-height:18px; white-space:nowrap; }
      .pzh-empty { display:flex; flex-direction:column; align-items:center; gap:8px; padding:48px 20px; border:0.5px dashed var(--dsw-alias-border-l2); border-radius:var(--dsw-radius-lg, 12px); background:var(--dsw-alias-bg-layer-1); text-align:center; }
      .pzh-emptyIcon { color:var(--dsw-alias-label-tertiary); }
      .pzh-emptyTitle { margin:2px 0 0; font-size:14px; line-height:20px; font-weight:600; color:var(--dsw-alias-label-primary); }
      .pzh-emptyText { margin:0; color:var(--dsw-alias-label-secondary); font-size:12px; line-height:18px; }
      .pzh-emptyButton { margin-top:4px; padding:6px 12px; border:0.5px solid var(--dsw-alias-border-l2); border-radius:8px; background:transparent; color:var(--dsw-alias-label-primary); font:inherit; font-size:12px; line-height:18px; cursor:pointer; }
      .pzh-emptyButton:hover { background:var(--dsw-alias-interactive-bg-hover); }
      .pzh-toast { position:fixed; left:50%; bottom:26px; z-index:1000; display:inline-flex; align-items:center; gap:7px; max-width:min(520px,calc(100vw - 32px)); padding:9px 14px; border:0.5px solid var(--dsw-alias-border-l2); border-radius:999px; background:var(--dsw-alias-bg-overlay); color:var(--dsw-alias-label-primary); box-shadow:0 8px 24px color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent); font-size:12px; line-height:18px; opacity:1; pointer-events:none; transform:translateX(-50%) translateY(0); transition:opacity .16s ease, transform .16s ease; }
      .pzh-toastEmpty { opacity:0; transform:translateX(-50%) translateY(6px); }
      .pzh-toast[data-kind='success'] svg { color:var(--dsw-alias-state-success-primary); }
      .pzh-toast[data-kind='error'] svg { color:var(--dsw-alias-state-error-primary); }
      @media (hover:hover) {
        .pzh-card:hover { border-color:var(--dsw-alias-border-l2); background:var(--dsw-alias-bg-layer-2); transform:translateY(-1px); }
        .pzh-card:hover .pzh-cardCopy { color:var(--dsw-alias-brand-primary); }
      }
      @container pzh-page (max-width:880px) { .pzh-grid { grid-template-columns:repeat(2,minmax(0,1fr)); } }
      @container pzh-page (max-width:620px) {
        .pzh-hero { align-items:flex-start; padding:15px; }
        .pzh-title { font-size:19px; line-height:26px; }
        .pzh-grid { grid-template-columns:minmax(0,1fr); }
        .pzh-cardSummary { -webkit-line-clamp:4; }
        .pzh-help { padding:12px; }
      }
      @media (max-width:620px) { .pzh-page { gap:12px; } }
    `

    function interpolate(template, params) {
      if (!params) return template
      return String(template).replace(/\{(\w+)\}/g, (match, key) => (
        params[key] === undefined || params[key] === null ? match : String(params[key])
      ))
    }

    function lookupText(dict, key, params) {
      return interpolate(dict[key] === undefined ? zh[key] || key : dict[key], params)
    }

    function fallbackChinese(key, params) {
      return lookupText(zh, key, params)
    }

    function groupLabel(group, t) {
      const key = GROUP_KEYS[group]
      return key === undefined ? group : t(key)
    }

    function groupIcon(group) {
      return GROUP_ICONS[group] || 'spark'
    }

    const TRIGGER_ICON_COMPONENTS = new Map()

    function triggerIconComponent(group) {
      const iconName = groupIcon(group)
      if (!TRIGGER_ICON_COMPONENTS.has(iconName)) {
        TRIGGER_ICON_COMPONENTS.set(iconName, function PstackTriggerIcon({ size = 14 }) {
          return h(Icon, { name: iconName, size })
        })
      }
      return TRIGGER_ICON_COMPONENTS.get(iconName)
    }

    function Icon({ name, size = 16, strokeWidth = 1.8 }) {
      const shapes = ICONS[name] || ICONS.spark
      return h('svg', {
        viewBox: '0 0 24 24',
        width: size,
        height: size,
        fill: 'none',
        stroke: 'currentColor',
        strokeWidth,
        strokeLinecap: 'round',
        strokeLinejoin: 'round',
        'aria-hidden': 'true',
        focusable: 'false',
      }, shapes.map((shape, index) => h(shape[0], { ...shape[1], key: index })))
    }

    function PstackPanelIcon({ size = 16 }) {
      return h(Icon, { name: 'layers', size, strokeWidth: 1.75 })
    }

    function BrandMark({ size = 56 }) {
      return h('svg', {
        width: size,
        height: size,
        viewBox: '0 0 64 64',
        'aria-hidden': 'true',
        focusable: 'false',
      }, [
        h('defs', { key: 'defs' },
          h('linearGradient', { id: 'pzh-mark-top', x1: '0', y1: '0', x2: '1', y2: '1' },
            h('stop', { offset: '0', stopColor: '#fde68a' }),
            h('stop', { offset: '1', stopColor: '#f59e0b' }),
          ),
        ),
        h('rect', { key: 'bg', width: 64, height: 64, rx: 14, fill: '#111827' }),
        h('path', { key: 'top', d: 'M32 13 51 23 32 33 13 23Z', fill: 'url(#pzh-mark-top)' }),
        h('path', { key: 'middle', d: 'M13 31 32 41 51 31', fill: 'none', stroke: '#f59e0b', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.85 }),
        h('path', { key: 'bottom', d: 'M13 40 32 50 51 40', fill: 'none', stroke: '#d97706', strokeWidth: 4, strokeLinecap: 'round', strokeLinejoin: 'round', opacity: 0.7 }),
        h('circle', { key: 'status', cx: 49, cy: 15, r: 4, fill: '#34d399' }),
      ])
    }

    function SkillCard({ skill, t, copied, onCopy }) {
      const command = '/' + skill.name
      const footerLabel = copied ? t('copiedInline') : t('copyHint')
      const groupId = 'pzh-skill-group-' + skill.id
      const summaryId = 'pzh-skill-summary-' + skill.id
      return h('li', { className: 'pzh-cardItem' },
        h('button', {
          type: 'button',
          className: 'pzh-card',
          'aria-label': t('copySkill', { name: skill.name }),
          'aria-describedby': groupId + ' ' + summaryId,
          onClick: () => onCopy(skill),
        },
        h('span', { className: 'pzh-cardIcon', 'aria-hidden': 'true' },
          h(Icon, { name: groupIcon(skill.group), size: 19 }),
        ),
        h('span', { className: 'pzh-cardBody' },
          h('span', { className: 'pzh-cardGroup', id: groupId }, groupLabel(skill.group, t)),
          h('span', { className: 'pzh-cardName' }, skill.name),
          h('span', { className: 'pzh-cardSummary', id: summaryId }, skill.summary),
          h('span', { className: 'pzh-cardFooter' },
            h('span', { className: 'pzh-command' }, command),
            h('span', { className: 'pzh-cardCopy', 'data-copied': copied ? 'true' : 'false' },
              h(Icon, { name: copied ? 'check' : 'copy', size: 12 }),
              footerLabel,
            ),
          ),
        ),
      ))
    }

    function createSlashSource(t) {
      const all = CATALOG.skills
      return {
        trigger: '/',
        name: 'pstack-zh',
        order: -10,
        showGroupTitle: false,
        async candidates(_session, request) {
          if (request.signal && request.signal.aborted) return []
          const raw = String(request.query || '').trim().toLowerCase()
          const tokens = raw === '' ? [] : raw.split(/\s+/).filter(Boolean)
          const limit = raw === '' ? 8 : 10
          const matches = []
          for (const skill of all) {
            if (tokens.length > 0) {
              const haystack = (
                skill.name + ' ' + skill.summary + ' ' +
                skill.group + ' ' + groupLabel(skill.group, t)
              ).toLowerCase()
              if (!tokens.every(token => haystack.includes(token))) continue
            }
            matches.push(skill)
            if (matches.length >= limit) break
          }
          return matches.map(skill => ({
            name: skill.name,
            description: skill.summary,
            icon: triggerIconComponent(skill.group),
            section: groupLabel(skill.group, t),
          }))
        },
        onPick({ candidate }) {
          return { text: '/' + candidate.name + ' ' }
        },
      }
    }

    function PstackSkillsPage(props) {
      const t = typeof props.t === 'function' ? props.t : fallbackChinese
      const [query, setQuery] = useState('')
      const [group, setGroup] = useState('all')
      const [copiedId, setCopiedId] = useState(null)
      const [feedback, setFeedback] = useState(null)
      const timerRef = useRef(null)
      const searchRef = useRef(null)

      useEffect(() => () => {
        if (timerRef.current !== null) clearTimeout(timerRef.current)
      }, [])

      const groupCounts = useMemo(() => {
        const counts = new Map()
        for (const skill of CATALOG.skills) counts.set(skill.group, (counts.get(skill.group) || 0) + 1)
        return counts
      }, [])

      const filtered = useMemo(() => {
        const tokens = query.trim().toLowerCase().split(/\s+/).filter(Boolean)
        return CATALOG.skills.filter(skill => {
          if (group !== 'all' && skill.group !== group) return false
          if (tokens.length === 0) return true
          const haystack = (skill.name + ' ' + skill.id + ' ' + skill.summary + ' ' + skill.group).toLowerCase()
          return tokens.every(token => haystack.includes(token))
        })
      }, [group, query])

      const total = CATALOG.skills.length
      const principleCount = groupCounts.get('原则') || 0
      const trimmedQuery = query.trim()

      async function copySkill(skill) {
        const command = '/' + skill.name + ' '
        let ok = false
        try {
          if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            await navigator.clipboard.writeText(command)
            ok = true
          }
        } catch (error) {
          ok = false
        }
        if (!ok) {
          const previousFocus = document.activeElement
          let area = null
          try {
            area = document.createElement('textarea')
            area.value = command
            area.setAttribute('readonly', '')
            area.style.position = 'fixed'
            area.style.top = '-1000px'
            area.style.opacity = '0'
            document.body.appendChild(area)
            area.select()
            ok = document.execCommand('copy')
          } catch (error) {
            ok = false
          } finally {
            if (area !== null && area.parentNode !== null) area.parentNode.removeChild(area)
            if (previousFocus !== null && typeof previousFocus.focus === 'function') previousFocus.focus()
          }
        }
        setCopiedId(ok ? skill.id : null)
        setFeedback({
          kind: ok ? 'success' : 'error',
          text: ok ? t('copiedToast', { name: skill.name }) : t('copyFailedToast', { name: skill.name }),
        })
        if (timerRef.current !== null) clearTimeout(timerRef.current)
        timerRef.current = setTimeout(() => {
          timerRef.current = null
          setCopiedId(null)
          setFeedback(null)
        }, 2600)
      }

      function clearFilters() {
        setQuery('')
        setGroup('all')
        if (searchRef.current !== null) searchRef.current.focus()
      }

      const countText = trimmedQuery === ''
        ? t('results', { count: filtered.length })
        : t('resultsFor', { query: trimmedQuery, count: filtered.length })

      return h(React.Fragment, null,
        h('style', { key: 'styles' }, STYLES),
        h('section', { className: 'pzh-page', 'aria-label': t('title') },
          h('header', { className: 'pzh-hero' },
            h('div', { className: 'pzh-mark' }, h(BrandMark, { size: 58 })),
            h('div', { className: 'pzh-heroCopy' },
              h('span', { className: 'pzh-kicker' }, t('kicker')),
              h('h1', { className: 'pzh-title' }, t('title')),
              h('p', { className: 'pzh-intro' }, t('intro')),
            ),
            h('div', { className: 'pzh-stats', role: 'group', 'aria-label': t('statsLabel') },
              h('span', { className: 'pzh-stat' }, h('strong', null, String(total)), h('span', null, t('skillsUnit'))),
              h('span', { className: 'pzh-stat' }, h('strong', null, String(PLAYBOOK_COUNT)), h('span', null, t('playbooksUnit'))),
              h('span', { className: 'pzh-stat' }, h('strong', null, String(principleCount)), h('span', null, t('principlesUnit'))),
            ),
          ),
          h('div', { className: 'pzh-toolbar' },
            h('div', { className: 'pzh-search' },
              h('span', { className: 'pzh-searchIcon', 'aria-hidden': 'true' }, h(Icon, { name: 'search', size: 16 })),
              h('input', {
                ref: searchRef,
                type: 'search',
                className: 'pzh-searchInput',
                value: query,
                onChange: event => setQuery(event.target.value),
                placeholder: t('searchPlaceholder'),
                'aria-label': t('searchLabel'),
                spellCheck: false,
                autoComplete: 'off',
              }),
              query === '' ? null : h('button', {
                type: 'button',
                className: 'pzh-clearSearch',
                'aria-label': t('clearSearch'),
                onClick: () => {
                  setQuery('')
                  if (searchRef.current !== null) searchRef.current.focus()
                },
              }, h(Icon, { name: 'close', size: 14 })),
            ),
            h('span', { className: 'pzh-count', role: 'status', 'aria-live': 'polite' }, countText),
          ),
          h('div', { className: 'pzh-chips', role: 'group', 'aria-label': t('filterLabel') },
            h('button', {
              type: 'button',
              className: 'pzh-chip',
              'aria-pressed': group === 'all',
              onClick: () => setGroup('all'),
            }, t('all'), h('span', { className: 'pzh-chipCount' }, String(total))),
            CATALOG.groups.map(name => h('button', {
              key: name,
              type: 'button',
              className: 'pzh-chip',
              'aria-pressed': group === name,
              onClick: () => setGroup(name),
            }, groupLabel(name, t), h('span', { className: 'pzh-chipCount' }, String(groupCounts.get(name) || 0)))),
          ),
          filtered.length === 0
            ? h('div', { className: 'pzh-empty', role: 'status' },
              h('span', { className: 'pzh-emptyIcon' }, h(Icon, { name: 'search', size: 26 })),
              h('h2', { className: 'pzh-emptyTitle' }, t('noResultsTitle')),
              h('p', { className: 'pzh-emptyText' }, t('noResultsHint')),
              h('button', { type: 'button', className: 'pzh-emptyButton', onClick: clearFilters }, t('clearFilters')),
            )
            : h('ul', { className: 'pzh-grid', 'aria-label': t('title') },
              filtered.map(skill => h(SkillCard, {
                key: skill.id,
                skill,
                t,
                copied: copiedId === skill.id,
                onCopy: copySkill,
              })),
            ),
          h('aside', { className: 'pzh-help' },
            h('span', { className: 'pzh-helpIcon', 'aria-hidden': 'true' }, h(Icon, { name: 'info', size: 18 })),
            h('div', { className: 'pzh-helpBody' },
              h('h2', { className: 'pzh-helpTitle' }, t('howTitle')),
              h('p', { className: 'pzh-helpText' }, t('howBody')),
              h('div', { className: 'pzh-example' }, t('howExample')),
              h('p', { className: 'pzh-helpText' }, t('howSticky')),
              h('p', { className: 'pzh-helpNote' }, t('howBilingual')),
            ),
          ),
        ),
        h('div', {
          key: 'toast',
          className: feedback === null ? 'pzh-toast pzh-toastEmpty' : 'pzh-toast',
          'data-kind': feedback === null ? 'success' : feedback.kind,
          role: 'status',
          'aria-live': 'polite',
        }, feedback === null ? null : [
          h(Icon, { key: 'icon', name: feedback.kind === 'success' ? 'check' : 'alert', size: 16 }),
          h('span', { key: 'text' }, feedback.text),
        ]),
      )
    }

    const locales = { zh, en }

    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, locales), 'pstack-zh: Chinese skills page locale')
        const bound = ctx.locale.bind(NS)
        const t = (key, params) => bound(key, params)
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main',
          key: PANEL_ID,
          locale: NS,
        }, PstackSkillsPage))
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist',
          id: PANEL_ID,
          order: 5,
          label: () => t('panel'),
          locale: NS,
        }, PstackPanelIcon))
        ctx.inject(['inputTriggers'], scoped => {
          scoped.effect(
            () => scoped.inputTriggers.registerSource(createSlashSource(t)),
            'pstack-zh: Chinese skills slash source',
          )
        })
      },
    }
  },
})
