# Native host smoke tests

These opt-in checks install the generated plugin through each host's CLI and run from an empty workspace. The previous 3.5.0 local build was exercised on macOS with Codex CLI 0.167.0, Claude Code 2.1.308, DeepSeek Harness 0.2.2-rc.5, and Antigravity CLI 1.5.20. Use Node.js 22.16.0 or later. For payload-level tests, run `npm run test:packages` after building.

## Set up an isolated workspace

Run the following from the repository root in a new Bash shell. Keep that shell for the host commands below. The wrapper supplies temporary profile paths per command, and exiting the shell removes the temporary workspace and profiles.

```bash
set -eu
repo=$(pwd -P)
plugin=awesome-tdx-finance-toolbox
smoke=$(mktemp -d)
trap 'rm -rf -- "$smoke"' EXIT
mkdir -p "$smoke/home" "$smoke/codex" "$smoke/claude" "$smoke/empty"

tdx_smoke() (
  cd "$smoke/empty"
  if [ "${TDX_SMOKE_LIVE:-0}" != 1 ]; then
    unset TDX_API_TOKEN TDX_API_KEY
  fi
  env HOME="$smoke/home" \
    XDG_CONFIG_HOME="$smoke/config" XDG_DATA_HOME="$smoke/data" XDG_CACHE_HOME="$smoke/cache" \
    CODEX_HOME="$smoke/codex" CLAUDE_CONFIG_DIR="$smoke/claude" \
    DSH_HOME="$smoke/dsh" DSH_AGENTS_HOME="$smoke/agents" PNPM_HOME="$smoke/pnpm" \
    "$@"
)

tdx_smoke npm --prefix "$repo" ci
tdx_smoke npm --prefix "$repo" run build
version=$(tdx_smoke node -p 'require(process.argv[1]).version' "$repo/package.json")
tdx_smoke node --version
tdx_smoke codex --version
tdx_smoke claude --version
tdx_smoke dsh --version
tdx_smoke agy --version
```

## Codex

```bash
tdx_smoke codex plugin marketplace add "$repo/dist/codex"
tdx_smoke codex plugin add "$plugin@tdx-toolbox" --json
tdx_smoke node "$repo/tests/hosts/codex-smoke.mjs"
```

The helper uses Codex's local app-server to list skills, check that `tdx-company-info` is enabled, start an ephemeral read-only thread, and exercise the installed MCP server. It checks for eight tools and 100/50 index rows for the full and `宽基规模` calls.

## Claude Code

```bash
tdx_smoke claude plugin validate "$repo/dist/claude-code/plugins/$plugin" --strict
tdx_smoke claude plugin marketplace add "$repo/dist/claude-code"
tdx_smoke claude plugin install "$plugin@tdx-toolbox"
tdx_smoke claude plugin details "$plugin@tdx-toolbox"
tdx_smoke claude mcp list
```

The plugin inventory should show 48 skills, including `tdx-company-info`. The health check should show `plugin:awesome-tdx-finance-toolbox:tdx-finance-mcp` as connected. The 3.5.0 local acceptance run also used a deterministic loopback model response to verify the namespaced skill and its MCP tool mapping.

## DeepSeek Harness

```bash
for profile in web headless; do
  tdx_smoke dsh plugin --profile "$profile" add "$repo/dist/dsh-tdx-finance-toolbox-$version.tgz"
done
patch="$repo/tests/hosts/dsh-smoke.patch.yml"
tdx_smoke dsh web --patch "$patch" --host 127.0.0.1 --no-open --port 0 > "$smoke/web.log" 2>&1
tdx_smoke dsh headless --patch "$patch" 'TDX native registry smoke' > "$smoke/headless.log" 2>&1
grep -h '^TDX smoke:' "$smoke/web.log" "$smoke/headless.log"
```

The temporary overlay checks the actual host registries in each profile, loads the company skill, and calls `mcp__tdx-finance-mcp__tdx_index_list` twice. Both profiles should report 48 TDX skills, eight tools, and the 100/50 index rows. The web profile may print a local bootstrap URL into its scratch log. Share only the `TDX smoke:` output.

## Antigravity CLI

```bash
tdx_smoke agy plugin validate "$repo/dist/antigravity/plugins/$plugin" --strict
tdx_smoke agy plugin install "$repo/dist/antigravity/plugins/$plugin"
tdx_smoke agy plugin list --json
```

The inventory should show the enabled v1.0.0 plugin with 48 skills, including `tdx-company-info`, and one MCP server named `tdx-finance-mcp`. A model-driven session requires Antigravity authentication.

## Optional live company overview

Codex and DSH can run F10 through their native registries. Set `TDX_API_TOKEN` or `TDX_API_KEY` in the test shell if the route requires a TDX credential.

```bash
TDX_SMOKE_LIVE=1 tdx_smoke node "$repo/tests/hosts/codex-smoke.mjs"
TDX_SMOKE_LIVE=1 tdx_smoke dsh web --patch "$patch" --host 127.0.0.1 --no-open --port 0 > "$smoke/web-live.log" 2>&1
TDX_SMOKE_LIVE=1 tdx_smoke dsh headless --patch "$patch" 'TDX native registry smoke' > "$smoke/headless-live.log" 2>&1
grep -h '^TDX smoke:' "$smoke/web-live.log" "$smoke/headless-live.log"
```

## Optional signed-in model checks

Authenticate only in the temporary profile before these checks. Launch the host through `tdx_smoke` so it reads the plugin installed above. In each host, a fresh session with `查一下平安银行（000001）的公司概要` checks natural-language skill selection. The explicit slash commands below check invocation in Claude Code and Antigravity.

```bash
TDX_SMOKE_LIVE=1 tdx_smoke claude -p '/awesome-tdx-finance-toolbox:tdx-company-info 查一下平安银行（000001）的公司概要'
TDX_SMOKE_LIVE=1 tdx_smoke agy -p '/tdx-company-info 查一下平安银行（000001）的公司概要'
```

Confirm the selected skill, a call to the host's installed `tdx_api_data` with `{"entry":"TdxSharePCCW.tdxf10_gg_zxts","code":"000001","fixedTag":"gsgy"}`, and an upstream response containing Ping An Bank's identity and a business field such as `business_overview`. Record authentication or upstream errors separately from installation and discovery.
