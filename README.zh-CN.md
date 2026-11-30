# awesome-tdx-finance-toolbox

[English](README.md) · 简体中文

让 AI 助手使用通达信（TDX）数据研究 A 股。仓库包含 **8 个数据工具和 48 个投研技能**。例如，助手可以把公司简称解析为证券代码和市场号，再查询 F10 公司概要，按技能中的指引解释主营业务。

1.0.0 可以构建 **Codex、Claude Code、DeepSeek Harness（DSH）和 Antigravity CLI** 的原生插件包。OpenClaw 插件和独立 MCP 命令共用同一份八工具实现。启动服务、发现技能、查询两个内置目录都无需 Token。联网查询的可用性取决于上游路由和网络。[架构与验收记录](docs/architecture.md)

本仓库的版本线从 **1.0.0** 开始。已安装历史 3.x 软件包的用户需要显式安装对应宿主的 1.0.0 产物。独立 npm 包请使用下面列出的 1.0.0 tarball。普通版本升级不会从 3.x 选中 1.0.0。[版本与迁移说明](docs/versioning.md)

## 构建并安装原生插件

源码用户请先在仓库根目录用 Node.js 22.16.0 或更高版本运行 `npm ci` 和 `npm run build`，然后在该目录执行对应宿主的命令。使用发行压缩包时，解压后在包含 `dist/` 的目录执行安装命令即可。各宿主 CLI 有自己的 Node.js 与账号登录要求。

| 宿主 | 安装命令 |
|---|---|
| Codex | `codex plugin marketplace add ./dist/codex` → `codex plugin add awesome-tdx-finance-toolbox@tdx-toolbox` |
| Claude Code | `claude plugin marketplace add ./dist/claude-code` → `claude plugin install awesome-tdx-finance-toolbox@tdx-toolbox` |
| DeepSeek Harness | `dsh plugin --profile web add "$PWD/dist/dsh-tdx-finance-toolbox-1.0.0.tgz"` |
| Antigravity CLI | `agy plugin install ./dist/antigravity/plugins/awesome-tdx-finance-toolbox` |

DSH 的 headless 模式把参数换为 `--profile headless`。本地 marketplace 请保存在固定位置。如只需 MCP，执行 `npm install --global ./dist/tdx-tdx-finance-mcp-1.0.0.tgz`，再让客户端启动 `tdx-finance-mcp`。如只需一个技能，从 `dist/skills/` 复制其完整目录到宿主支持的技能位置。调用通达信工具的技能需要同时配置 MCP 服务。

## 从源码运行 MCP 服务

准备 Node.js **22.16.0 或更高版本**、npm 和 Git，使用有访问权限的账号克隆仓库。

```sh
git clone https://github.com/matrevi/awesome-tdx-finance-toolbox.git
cd awesome-tdx-finance-toolbox
npm ci
```

让 MCP 客户端通过 **node** 启动 **mcp-stdio.mjs**，参数填本地检出目录的绝对路径。以下示例适用于使用 `mcpServers` JSON 配置的客户端。请替换示例路径；Windows 可写成 `C:/projects/awesome-tdx-finance-toolbox/mcp-stdio.mjs`。

```json
{
  "mcpServers": {
    "tdx-finance-mcp": {
      "command": "node",
      "args": ["/absolute/path/to/awesome-tdx-finance-toolbox/mcp-stdio.mjs"]
    }
  }
}
```

打开新会话，询问 **“列出通达信本地目录中的主要指数”**。助手应以 `{}` 调用 `tdx_index_list`。内置快照有 100 条记录，无需通达信 Token。直接在终端启动时，服务会等待标准输入中的协议消息，诊断日志写入标准错误。

若上游路由要求授权，可把通达信数据服务 Token 注入 MCP 服务进程的环境变量。stdio 入口优先读取 `TDX_API_TOKEN`，其次读取 `TDX_API_KEY`。可以问 **“平安银行（000001）的主营业务是什么？”** 公司概要对应的 `tdx_api_data` 参数如下。证券代码用字符串表示，保留前导零。[公司信息技能](skills/tdx-company-info/SKILL.md)

```json
{"entry":"TdxSharePCCW.tdxf10_gg_zxts","code":"000001","fixedTag":"gsgy"}
```

## 在 OpenClaw 中使用插件和技能

装好依赖后，在仓库根目录执行 `openclaw plugins install . --link` 链接本地检出。联网查询可在 `tdx-finance-mcp` 的插件配置中设置 `tdxApiToken`，运行时也会回退读取 `TDX_API_KEY`。用 `openclaw plugins inspect tdx-finance-mcp` 查看注册情况。仓库的 `install.sh` 和 `install.ps1` 使用当前本地检出。OpenClaw 可能提示确认本地来源和插件声明的能力。[OpenClaw 插件命令](https://docs.openclaw.ai/cli/plugins)

技能位于 `skills/<目录名>/`。按需单装时，把整个技能目录复制到宿主的技能目录，随附的脚本和参考资料才能按相对路径找到。注册 MCP 会提供工具，技能发现由宿主另行处理。例如，盘中跟踪带有 Node.js 指标脚本，OBV+MA 和“一进二”的部分模式需要 Python 或 Windows 本地通达信终端。[技能清单与中文触发示例](SKILLS.md)

## 数据工具

| 工具 | 可查询的内容 | 数据来源 |
|---|---|---|
| `tdx_api_data` | F10 公司概要、财务、股东、分红、交易及其他路由数据 | 通达信网关 |
| `tdx_quotes` | 行情快照、价格变动和五档盘口 | 通达信网关 |
| `tdx_kline` | 多周期历史 K 线，支持复权选项 | 通达信网关 |
| `tdx_lookup_stock` | 根据名称或别名查找证券代码和市场 | 通达信实体检索 |
| `tdx_screener` | 符合自然语言筛选条件的证券 | 通达信网关 |
| `tdx_indicator_select` | 与查询条件匹配的金融指标 | 通达信网关 |
| `tdx_index_list` | 100 个主要指数的快照 | 内置目录 |
| `tdx_industry_list` | 503 个行业板块的三级目录快照 | 内置目录 |

检查参数传递时，可分别以 `{}` 和 `{"group":"宽基规模"}` 调用 `tdx_index_list`。当前快照的全量和分组结果分别为 100 条和 50 条。联网查询若返回空表，可按证券市场号、F10 路由和上游响应逐项核对。[接口与数据字典](references/tdx-finance-mcp-接口与数据字典.md) · [F10 路由目录](references/F10-catalog.md)

## 开发与验证

运行 `npm run check` 和 `npm test` 检查入口语法及离线工具契约。构建后运行 `npm run test:packages`，验证安装产物可实际响应工具调用。`node tests/run-tests.mjs` 会向通达信发起真实请求，并向 `tests/` 写入报告。[测试说明](tests/README.md) · [仓库协作约定](AGENTS.md) · [变更记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
