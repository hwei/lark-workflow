# lark-workflow

让本地 Coding Agent 和你通过飞书进行非对称异步协作：当 Orchestrator 和多个 Subagent 并行推进、终端里充满 tool call 刷屏时，Agent 把进度、待决策问题和长篇报告发到飞书，避免关键信息在聊天流里被淹没；你的回复、决策和新指令仍然直接发在 Coding Agent 默认聊天框中（长需求或反馈可写在飞书文档后贴入链接）。

本项目不是 Agent 平台，只是一个 Skill 加一个小脚本，建立在官方 [`lark-cli`](https://github.com/larksuite/cli) 之上。设计理念见 [VISION.md](VISION.md)，调研要点见 [docs/feishu-findings.md](docs/feishu-findings.md)。

## 包含什么

| 路径 | 作用 |
|---|---|
| `skills/lark-workflow/SKILL.md` | 非对称沟通原则（飞书单向输出 + CLI 回复）、一个 session 一个群的绑定流程、问题编号与发消息规范、文档引用读取与反馈 issue 规则 |
| `skills/lark-workflow/scripts/read-ref.mjs` | 只读文档块引用指向的内容；引用失效时只报错，不回退为读取整篇文档 |

## 安装

需要 Node.js。所有步骤只做一次。

1. **安装 lark-cli**
   ```
   npm install -g @larksuite/cli
   ```
   它的使用指南已内置在命令里（`lark-cli skills list` / `lark-cli skills read <name>`），不需要另外安装官方 Skills。
2. **创建你自己的飞书应用**（在浏览器里确认）
   ```
   lark-cli config init --new --brand feishu
   lark-cli auth login --recommend
   lark-cli auth status
   ```
   `auth status` 里 `bot` 和 `user` 两个身份都应是 `ready`。
3. **安装本 Skill**
   ```
   npx skills add hwei/lark-workflow -g -a codex -y
   ```
   这会把它复制到 `~/.agents/skills/lark-workflow`。Codex CLI、pi 和 Kiro CLI（3.7.1 及以上）都会读取这个目录，所以一份就够。`-a codex` 是为了只装到这个通用目录，避免 `skills` 把它同时链接进你以前选过的其他 Agent。其他 Agent 的目录不同，以其文档为准。更新用 `npx skills update`。
4. **验证**：在任意项目里对 Agent 说"用 lark-workflow 开始飞书协作"。它应当创建一个群并发送第一条说明（写明该群仅用于单向输出、回复请发回默认聊天框）；随后把一篇飞书文档的块引用链接贴进 Coding Agent 默认聊天框，验证它只读取该块内容。

## 使用

- 每开一个新 session，需要时让 Agent 启动工作流。它会为这个 session 建一个群，用来推送进度、带编号的待决策问题（如 `[Q1]`）、Subagent 动态和文档报告链接；该群仅作单向异步输出，不监听群内回复。
- 你的回复、决策确认和新指令都直接发在 Coding Agent 默认聊天框里（例如 `"Q1 按方案 B，Q2 先跳过"`）。如果某个未回复的问题真正阻塞了后续工作，Agent 会在默认聊天框里提醒你。
- 想让某个 session 继续使用已有群，把群链接或 `chat_id` 告诉它。
- session 结束后群不会被自动删除，你可以在飞书里点"完成"隐藏它。
- 在飞书文档里复制段落或章节的块引用链接贴到默认聊天框给 Agent，它只会读这一块；在报告文档里写完评论后，也在默认聊天框里告知 Agent 去读取即可。

## 已知限制

- 飞书群为单向异步输出通道，不监听群内回复；所有回复、决策与指令触发都在 Coding Agent 默认聊天框中进行（暂不支持仅通过手机飞书群直接向 Agent 发指令）。
- 字符级选区不支持，划词链接返回整段。

## 反馈

Agent 在使用中发现重复步骤、不便或规则缺失时，会按 Skill 里的规则向本仓库提交带 `agent-feedback` 标签的 issue，内容会先脱敏。你也可以直接提 issue 或 PR。

## 许可证

MIT
