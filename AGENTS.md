# PStack 中文工坊 · 仓库规则

- 公开名称：**PStack 中文工坊**
- npm 包名与 GitHub 仓库名：**`dsh-pstack-zh`**
- 许可：MIT；上游署名与许可证见 [LICENSE](LICENSE)、[NOTICE.md](NOTICE.md)
- 适用范围：本仓库的所有文件、提交、发布分支和 GitHub Release。

本文件是公开仓库的强制规则。用户明确指令与宿主安全策略优先；任何自动化或贡献者在修改、提交、打标签、发版前都必须遵守。详细清单见 [docs/发布与脱敏规则.md](docs/发布与脱敏规则.md)。

## 1. 公开之前必须脱敏

禁止把以下内容写进本仓库、提交说明、标签、Release、Issue 或截图：

- 任何本地绝对路径：Windows 盘符路径、UNC 路径、`/Users/<真实用户>`、`/home/<真实用户>`、带真实用户目录的 `file://` URL；文档示例请使用 `/virtual/...`、`~/...`、`.dsh/...` 或 `<占位符>`；
- 真实姓名、用户名、邮箱、手机号、主机名、头像、账号 ID、组织内部信息，以及从个人 Git 配置继承的作者身份；
- 会话历史、会话标题、工作区列表、项目名、时间戳、任务树、聊天附件、剪贴板内容、模型凭据、`GH_TOKEN` 等任何真实值；
- API Key、访问令牌、密码、私钥、Cookie、`.env` 文件、`credentials`、`auth.json`、个人 `.dsh` 配置、数据库、日志或浏览器配置；
- 未脱敏截图：截图必须裁剪到只展示本插件页面或上游公开插图，不得包含操作系统标题栏、任务栏、通知、其他窗口、侧栏会话/工作区、头像或任何个人信息。

## 2. 可以提交什么

- Host/Client 源码、`cordis.patch.yml`、测试、生成脚本和公开截图；
- `skills/` 下的 pstack 技能树、`agents/`、`docs/harness/`、`docs/guide/`（保留上游 MIT 许可与署名）以及中文说明；
- 只含公开归属信息的 `LICENSE`、`NOTICE.md`、`README.md`、`AGENTS.md` 和 `docs/发布与脱敏规则.md`；
- 经审查的截图仅限 [docs/screenshots/dsh-pstack-zh-dark.png](docs/screenshots/dsh-pstack-zh-dark.png) 与 [docs/screenshots/dsh-pstack-zh-light.png](docs/screenshots/dsh-pstack-zh-light.png)，以及 `docs/guide/images/` 下六张上游公开插图。

`node_modules/`、`.git/`、`.cache/`、`.plugin-manager/`、本地 `.dsh/`、日志、临时文件、原包下载副本、中文手册工作文件、密钥与本地截图永远不入库；规则见 [.gitignore](.gitignore)。

## 3. 必须运行的提交前检查

在仓库根目录依次运行，任何一项失败都不得提交或发布：

```powershell
node scripts/build-client.mjs
node --test --test-isolation=none test/*.test.js
node scripts/check-skills.js
node scripts/audit-bundle.js
node scripts/check-public-release.mjs
```

- 修改中文目录或 `scripts/client.template.js` 后必须重新生成 `client.js`；
- 提交前人工检查 `git status --short`、`git diff --cached --stat` 和 `git ls-files`，不只依赖正则门禁；
- 门禁只能辅助发现常见模式，不能替代人工审阅截图、二进制文件和新增文档；对例外不得静默放行，必须写明理由并经过维护者确认。

## 4. Git 身份与提交

- 本仓库必须使用**仓库级通用贡献者身份**，不得复制或写入个人全局 Git 用户名/邮箱；
- 作者/提交者信息不得包含真实邮箱或私聊账号；
- 提交说明不写机器路径、会话 ID、个人链接或截图中的私人信息；
- 保持历史干净；若误提交密钥或个人信息，先撤销/轮换凭据，再在明确批准后清理历史（改写历史与强制推送需单独批准）。

## 5. GitHub 推送与发布

- **本地提交不等于获准推送**：`git push`、创建远端、打标签、GitHub Release、npm publish 都需要用户明确授权并指定目标；
- 推送前确认 `git remote -v` 指向用户确认的目标，`git log -1 --format=fuller` 不含个人身份，且公开检查通过；
- 不得用 `gh auth token`、复制浏览器登录态、读取系统凭据或任何绕过授权的方式获取推送权限；
- 未经用户明确指令不得创建 Pull Request、Issue、Release 或自动发布包；
- 发布后发现隐私泄漏，应停止扩散、告知用户、轮换受影响凭据，再按授权处理历史。
