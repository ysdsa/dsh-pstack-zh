# 来源与署名

本项目的公开名称是 **PStack 中文工坊**（包名 `dsh-pstack-zh`）。它是社区非官方移植，不代表 Cursor、DeepSeek、Lauren Tan 或 alvingao 的官方发布。

**pstack** 由 **Lauren Tan（poteto）** 创建和维护，以 MIT 许可证发布于 [`cursor/plugins`](https://github.com/cursor/plugins/tree/main/pstack)。

- 上游项目：<https://github.com/cursor/plugins/tree/main/pstack>
- 作者：Lauren Tan · <https://x.com/poteto>
- 版本：**0.15.51**
- 本次原包核对提交：[`0a7e681e52d45436846fd182ca728e7d5b5f7435`](https://github.com/cursor/plugins/commit/0a7e681e52d45436846fd182ca728e7d5b5f7435)
- 原包许可证：MIT，Copyright (c) 2026 Lauren Tan

技能、playbook、原则、代理说明和上游指南的原文来自 poteto。技能正文保留英文；README 与 `docs/` 中的中文说明由本项目维护。

## DSH 适配底座

本插件的一手 Host 适配层（技能提供者、粘性模式、路由读取、DSH 工具映射与原始技能树）来自：

- 仓库：[alvingao/pstack-dsh](https://github.com/alvingao/pstack-dsh)（npm 名 `@tanyun/pstack-dsh`）
- 固定提交：[`ec2cef47de8293cbea5c53ed44b2e32c215aed5d`](https://github.com/alvingao/pstack-dsh/commit/ec2cef47de8293cbea5c53ed44b2e32c215aed5d)
- 许可证：MIT，Copyright (c) 2026 Lauren Tan；Copyright (c) 2026 pstack-dsh contributors
- 该底座 NOTICE 标注的 pstack 上游基线为 `c6a1d764ee9eb0308ee099e17c04e566c76128b9`（同为 0.15.51）。本插件核对的原包与 GitHub HEAD 是上表里的 `0a7e681`。

## 本插件的修改

- 增加 `lib/catalog.zh.json`：61 个中文技能名、分组与中文简介；
- 增加 `lib/chinese.js`：中文技能系统上下文、`pstack_skill_zh` 只读载入工具、`/中文名` 用户调用适配；
- 重写 `index.js` 的注入标头与提供者：适配 DSH 0.3.0-rc.2 的任务工具，并隐藏内置英文模型/用户技能条目以避免中英文重复；
- 增加 `client.js` 与生成模板 `scripts/client.template.js`：注册左侧栏「中文技能」入口、`main` 中文技能主页面、搜索/分组/复制交互和内嵌分组图标；注册 `/` 中文技能候选来源；
- 生成 `client.js` 时内嵌同一份 61 条中文目录并写入 SHA-256 校验标记，由 `scripts/build-client.mjs` 保持与 JSON 同步；
- 将 `/pstack-mode` 的帮助、提醒文字改为中文，并支持 `开/关/状态` 参数；
- 重写 `skills/poteto-mode/scripts/bootstrap.ts`：移除静默 `bun install`、写入标记和自动重启，改为缺依赖时失败并提示人工安装；
- 修改 `skills/make-bot-ui/SKILL.md`：增加安全警告，移除 `curl | sudo sh` 与 `sudo tailscale up` 指令，默认仅绑定回环地址；
- 在 `skills/statechart/SKILL.md` 顶部增加安全警告；删除 `skills/statechart/scripts/test` 与 watch-pr 测试文件，减少自动安装与包体积；
- 移除原底座的 Cursor 清单、适配层测试与文档详情图声明；新增中文 README、安全审查报告、真实页面截图和离线测试。

本插件同样以 MIT 许可证分发；新增修改的版权声明为：

Copyright (c) 2026 pstack-zh contributors
