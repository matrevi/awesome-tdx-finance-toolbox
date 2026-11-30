# ![通达信金融工具箱](assets/tdx-finance-toolbox-logo-horizontal.webp)

<p align="center">
  <a href="README.md">English</a> · <strong>简体中文</strong> · <a href="#快速开始">快速开始</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-green" alt="MIT 许可证"></a>
  <a href="docs/versioning.md"><img src="https://img.shields.io/badge/version-1.0.0-blue" alt="项目版本 1.0.0"></a>
  <a href="#工具参考"><img src="https://img.shields.io/badge/MCP%20tools-8-blue" alt="8 个 MCP 工具"></a>
  <a href="#投研技能"><img src="https://img.shields.io/badge/skills-48-blueviolet" alt="48 个投研技能"></a>
</p>

<p align="center"><strong>用通达信数据，让 AI 助手帮你研究 A 股</strong></p>

在 Codex、Claude Code、DeepSeek Harness 或 Antigravity CLI 中，你可以查一笔行情、读一家公司的现金流量表，或复盘一只股票的盘中走势。工具负责取数，技能指导助手按研究问题选择数据、解读结果。

> 请列出通达信「宽基规模」分组里的前三个指数，附上带交易所后缀的代码。

这个问题可以离线回答。用 `{"group":"宽基规模"}` 调用 `tdx_index_list`，返回结果的前几行如下。

```text
主要指数清单: 50/100 个（分组: 宽基规模）
999999.SH 上证指数 [宽基规模]
399001.SZ 深证成指 [宽基规模]
399330.SZ 深证100 [宽基规模]
```

## 快速开始

使用 **Node.js 22.16 或更新版本**。从源码安装时，先克隆仓库并构建插件包。

```sh
git clone https://github.com/matrevi/awesome-tdx-finance-toolbox.git
cd awesome-tdx-finance-toolbox
npm ci
npm run build
```

如果已有包含 `dist/` 的发行压缩包，解压后直接进入包含 `dist/` 的目录。在当前目录执行对应客户端的命令。使用本地插件市场安装后，请保留市场目录及其路径。

<details open>
<summary><strong>Codex</strong></summary>

```sh
codex plugin marketplace add ./dist/codex
codex plugin add awesome-tdx-finance-toolbox@tdx-toolbox
```

</details>
<details>
<summary><strong>Claude Code</strong></summary>

```sh
claude plugin marketplace add ./dist/claude-code
claude plugin install awesome-tdx-finance-toolbox@tdx-toolbox
```

</details>
<details>
<summary><strong>DeepSeek Harness（DSH）</strong></summary>

```sh
dsh plugin --profile web add "$PWD/dist/dsh-tdx-finance-toolbox-1.0.0.tgz"
```

使用 headless 模式时，把参数换成 `--profile headless`。

</details>
<details>
<summary><strong>Antigravity CLI</strong></summary>

```sh
agy plugin install ./dist/antigravity/plugins/awesome-tdx-finance-toolbox
```

</details>
<details>
<summary><strong>OpenClaw</strong></summary>

在源码目录用 `npm ci` 安装依赖，然后链接本地插件并查看注册结果。

```sh
openclaw plugins install . --link
openclaw plugins inspect tdx-finance-mcp
```

</details>
<details>
<summary><strong>其他 MCP 客户端或单独安装技能</strong></summary>

如果客户端使用 `mcpServers` 配置，先在源码目录运行 `npm ci`，再配置客户端启动 stdio 服务。请把示例中的路径替换为本机 `mcp-stdio.mjs` 的绝对路径。Windows 路径可以使用正斜杠，例如 `C:/projects/awesome-tdx-finance-toolbox/mcp-stdio.mjs`。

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

如果想独立安装 MCP 服务，运行 `npm install --global ./dist/tdx-tdx-finance-mcp-1.0.0.tgz`，再配置客户端启动 `tdx-finance-mcp`。如果只想安装某个技能，从 `dist/skills/` 把该技能的整个目录复制到客户端的技能目录。需要查询通达信数据的技能也要连上 MCP 服务。

</details>

**验证连接。** 打开新会话，把开头的指数问题发给助手。工具应从 100 条指数记录中筛出 50 条，助手可以按提问列出前 3 条。这个检查无需通达信 Token。[各宿主验收指南](tests/hosts/README.md)

## 投研技能

| 可以这样问助手 | 对应技能 |
| --- | --- |
| “平安银行（深市 000001）的主营业务是什么？” | [查询公司信息](skills/tdx-company-info/SKILL.md) |
| “查一下贵州茅台（600519）最新一期可查的现金流量表。” | [查询财务分析数据](skills/tdx-financials/SKILL.md) |
| “用 5 分钟 K 线看看中国铝业（601600）今天盘中的成交量是怎么变化的。” | [单股盘中跟踪分析](skills/tdx-intraday-tracking/SKILL.md) |

<details>
<summary>查看公司信息技能如何调用 F10</summary>

查询平安银行主营业务时，公司信息技能通过 `tdx_api_data` 获取 F10 公司概要。证券代码使用字符串，以保留前导零。

```json
{"entry":"TdxSharePCCW.tdxf10_gg_zxts","code":"000001","fixedTag":"gsgy"}
```

</details>

技能清单收录了全部 48 个技能的中文触发示例、工具依赖和使用流程。OBV+MA 量价共振和一进二选股等脚本策略还需要 Python。运行这些策略的本地 TQ 模式时，还需启动 Windows 通达信终端。[查看技能清单](SKILLS.md)

## 工具参考

| 工具 | 可查询的数据 |
| --- | --- |
| `tdx_lookup_stock` | 根据名称或别名查询证券代码和市场号 |
| `tdx_quotes` | 行情快照、价格变动和五档盘口 |
| `tdx_kline` | 历史 K 线，含开盘、最高、最低和收盘价，可选周期和复权方式 |
| `tdx_api_data` | F10 公司概要、财务、股东、分红和交易数据 |
| `tdx_screener` | 符合自然语言筛选条件的证券 |
| `tdx_indicator_select` | 与查询条件匹配的金融指标 |
| `tdx_index_list` | **离线** · 100 个主要指数，可按分组筛选 |
| `tdx_industry_list` | **离线** · 分为三级的 503 个行业板块 |

两个离线工具读取内置快照，其他六个工具会向通达信发起网络请求。可以先试一次匿名查询。如果上游路由要求授权，在 stdio 服务进程的环境中设置 `TDX_API_TOKEN`。服务也支持读取 `TDX_API_KEY`，优先使用前者。OpenClaw 优先读取插件配置中的 `tdxApiToken`，也支持环境变量 `TDX_API_KEY`。[接口与数据字典](references/tdx-finance-mcp-接口与数据字典.md) · [F10 路由目录](references/F10-catalog.md)

## 开发与验证

运行 `npm ci` 后，在仓库根目录执行以下离线检查。

```sh
npm run check
npm test
npm run build
npm run test:packages
```

安装包测试会从已安装的产物启动服务。要检查真实上游响应，运行 `node tests/run-tests.mjs`。它会向通达信发起请求，并把报告写入 `tests/`。[测试说明](tests/README.md) · [架构设计](docs/architecture.md) · [仓库协作约定](AGENTS.md)

工具箱的版本从 **1.0.0** 起算。如果已安装旧版 3.x，请显式安装对应宿主的 1.0.0 安装包。MCP 服务 ID 继续使用 `tdx-finance-mcp`。[版本与迁移说明](docs/versioning.md) · [变更记录](CHANGELOG.md) · [MIT 许可证](LICENSE)
