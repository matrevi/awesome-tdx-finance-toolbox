# awesome-tdx-finance-toolbox

English · [简体中文](README.zh-CN.md)

Use TongDaXin (TDX) data to research Chinese A-shares from an AI assistant. The repository contains **8 data tools and 48 research skills**. For example, an assistant can resolve a company name to its market and code, fetch its F10 company profile, and use a skill to explain its main business.

Version 1.0.0 builds native plugin packages for **Codex, Claude Code, DeepSeek Harness (DSH) and Antigravity CLI**. The OpenClaw plugin and standalone MCP command use the same eight tools. Credentials are optional for startup, skill discovery and both local catalogs. Availability of network tools depends on the upstream route and the network. [Architecture and verification](docs/architecture.md)

The repository's version line starts at **1.0.0**. If you already run a historical 3.x package, explicitly install the 1.0.0 artifact for your host. For the standalone npm package, use the 1.0.0 tarball below. An ordinary version upgrade from 3.x does not select 1.0.0. [Versioning and migration](docs/versioning.md)

## Build and install a host plugin

From a source checkout, run `npm ci` and `npm run build` with Node.js 22.16.0 or later. Run the command for your host from the checkout root. If using the release archive, run it from the extracted directory containing `dist/` and skip the build. A host CLI can have its own Node.js and sign-in requirements.

| Host | Install |
|---|---|
| Codex | `codex plugin marketplace add ./dist/codex` → `codex plugin add awesome-tdx-finance-toolbox@tdx-toolbox` |
| Claude Code | `claude plugin marketplace add ./dist/claude-code` → `claude plugin install awesome-tdx-finance-toolbox@tdx-toolbox` |
| DeepSeek Harness | `dsh plugin --profile web add "$PWD/dist/dsh-tdx-finance-toolbox-1.0.0.tgz"` |
| Antigravity CLI | `agy plugin install ./dist/antigravity/plugins/awesome-tdx-finance-toolbox` |

For DSH headless, substitute `--profile headless`. Keep the local marketplace directory at a stable path. To install only the MCP service, run `npm install --global ./dist/tdx-tdx-finance-mcp-1.0.0.tgz` and configure the client to launch `tdx-finance-mcp`. To install one skill, copy its complete directory from `dist/skills/` into a skills location supported by your host. A skill that calls a TDX tool needs the MCP service configured.

## Run the MCP server from source

Install Node.js **22.16.0 or later**, npm, and Git. Clone the repository using an account with access.

```sh
git clone https://github.com/matrevi/awesome-tdx-finance-toolbox.git
cd awesome-tdx-finance-toolbox
npm ci
```

Configure your MCP client to start **node** with the absolute path to **mcp-stdio.mjs**. For clients that use an `mcpServers` JSON object, the configuration looks like this. Replace the example path with your checkout path. On Windows, a path such as `C:/projects/awesome-tdx-finance-toolbox/mcp-stdio.mjs` works as a JSON string.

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

Start a session and ask **“List the major indices in the local TDX catalog.”** The assistant should call `tdx_index_list` with `{}`. The bundled snapshot contains 100 entries and works without a TDX token. The server reads protocol messages from stdin and writes diagnostic logs to stderr.

For a route that requires authorization, supply your TDX data-service token in the server process environment. The stdio entry reads `TDX_API_TOKEN` first and falls back to `TDX_API_KEY`. Try **“What is the main business of Ping An Bank (000001)?”** The F10 company overview uses `tdx_api_data` with the following arguments. Keep security codes as strings to preserve leading zeroes. [Company information skill](skills/tdx-company-info/SKILL.md)

```json
{"entry":"TdxSharePCCW.tdxf10_gg_zxts","code":"000001","fixedTag":"gsgy"}
```

## Use OpenClaw and the skills

With the dependencies installed, link the checkout from its root using `openclaw plugins install . --link`. Configure the `tdx-finance-mcp` plugin's `tdxApiToken` setting for live queries. The runtime also reads `TDX_API_KEY` as a fallback. Use `openclaw plugins inspect tdx-finance-mcp` to check the registration. The bundled `install.sh` and `install.ps1` use the local checkout. OpenClaw may ask for confirmation of local installation and declared capabilities. [OpenClaw plugin CLI](https://docs.openclaw.ai/cli/plugins)

Skills live in `skills/<directory>/`. When installing a skill separately into your host's skills directory, copy the whole folder so its scripts and reference files travel with it. MCP registration exposes the tools. Skill discovery is a separate host setup step. For example, the intraday tracking skill includes a Node.js indicator script, and some OBV/MA and first-to-second limit-up strategy modes require Python or a local Windows TDX terminal. [Skill catalog and trigger examples](SKILLS.md)

## Data tools

| Tool | What it returns | Data source |
|---|---|---|
| `tdx_api_data` | F10 company profiles, financials, shareholders, dividends, trading activity and other routed datasets | TDX gateway |
| `tdx_quotes` | Quote snapshot, price changes and five-level order book | TDX gateway |
| `tdx_kline` | Historical price bars across periods, with adjustment options | TDX gateway |
| `tdx_lookup_stock` | Security codes and markets matching a name or alias | TDX entity search |
| `tdx_screener` | Securities matching a natural-language screen | TDX gateway |
| `tdx_indicator_select` | Financial indicators matching a query | TDX gateway |
| `tdx_index_list` | Snapshot of 100 major indices | Bundled catalog |
| `tdx_industry_list` | Snapshot of 503 industry groups across three levels | Bundled catalog |

To check argument forwarding, call `tdx_index_list` first with `{}` and then with `{"group":"宽基规模"}`. The current snapshot returns 100 and 50 rows respectively. For live requests, check the market code, F10 route and upstream response when a lookup returns no rows. [API and data dictionary](references/tdx-finance-mcp-接口与数据字典.md) · [F10 route catalog](references/F10-catalog.md)

## Development

Run `npm run check` and `npm test` for syntax and offline contract tests. After building, run `npm run test:packages` to verify tool calls from installed artifacts. The live probe `node tests/run-tests.mjs` contacts TDX and writes reports under `tests/`. [Test guide](tests/README.md) · [Contributor instructions](AGENTS.md) · [Changelog](CHANGELOG.md) · [MIT license](LICENSE)
