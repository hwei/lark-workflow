# lark-workflow

让本地 Coding Agent 和你通过飞书异步协作：Agent 可以主动发消息、等你回复、读你贴的文档块引用；你在手机或电脑上随时参与，不必盯着终端。

本项目不是 Agent 平台，只是一个 Skill 加一个小脚本，建立在官方 [`lark-cli`](https://github.com/larksuite/cli) 之上。设计理念见 [VISION.md](VISION.md)，调研要点见 [docs/feishu-findings.md](docs/feishu-findings.md)。

## 包含什么

| 路径 | 作用 |
|---|---|
| `skills/lark-workflow/SKILL.md` | 沟通原则、一个 session 一个群的绑定流程、收发消息和监听方式、反馈 issue 的规则 |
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
3. **在飞书开发者后台给应用开通配置**（打开 `https://open.feishu.cn/app/<你的 App ID>`）
   - 权限管理：开通 `im:message.group_msg` 和 `im:message:readonly`（让 bot 能收到群里未 @ 的消息、读群历史）。
   - 事件与回调：订阅方式选"使用长连接接收事件"，添加事件 `im.message.receive_v1`。
   - 创建版本并发布。
4. **安装本 Skill**
   ```
   npx skills add hwei/lark-workflow -g -a codex -y
   ```
   这会把它复制到 `~/.agents/skills/lark-workflow`。Codex CLI、pi 和 Kiro CLI（3.7.1 及以上）都会读取这个目录，所以一份就够。`-a codex` 是为了只装到这个通用目录，避免 `skills` 把它同时链接进你以前选过的其他 Agent。其他 Agent 的目录不同，以其文档为准。更新用 `npx skills update`。
5. **验证**：在任意项目里对 Agent 说"用 lark-workflow 开始飞书协作"。它应当创建一个群并发来第一条消息；你在群里回复，Agent 应当能收到。

## 使用

- 每开一个新 session，需要时让 Agent 启动工作流。它会为这个 session 建一个群，你的回复通过 `chat_id` 路由到对应 session。
- 想让某个 session 继续使用已有群，把群链接或 `chat_id` 告诉它。
- session 结束后群不会被自动删除，你可以在飞书里点"完成"隐藏它。
- 在飞书文档里复制段落或章节的块引用链接贴给 Agent，它只会读这一块。

## 已知限制

- 空闲的 session 不会被新消息唤醒，回复只在 session 运行时被接收。
- 同一个飞书应用从**第二台机器**同时连接事件时的行为**未验证**。同一台机器上的多个 session 已验证可以各自监听、互不影响。
- 字符级选区不支持，划词链接返回整段。

## 反馈

Agent 在使用中发现重复步骤、不便或规则缺失时，会按 Skill 里的规则向本仓库提交带 `agent-feedback` 标签的 issue，内容会先脱敏。你也可以直接提 issue 或 PR。

## 许可证

MIT
