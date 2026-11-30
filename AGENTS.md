# Working on awesome-tdx-finance-toolbox

## Where to make a change

The JavaScript ESM runtime is under `src/`. Start with `src/tools/index.js` for the tool registry, `src/tdx/` for requests and parsers, and `src/mcp/stdio.mjs` for the MCP server. OpenClaw calls the shared registry through `adapters/openclaw/`. The root `index.js` and `mcp-stdio.mjs` are compatibility entry points. Host build inputs are under `adapters/`, skill sources under `skills/`, and tests and live probes under `tests/`. See the [architecture design](docs/architecture.md).

Keep one implementation of each TDX tool and one source directory per skill. For new host support, put installation metadata, launch configuration and skill discovery in the host adapter. Apply business-logic and parsing fixes to the shared implementation. Generate host packages from the shared sources. Edit the sources when a generated package needs a fix.

## Public interfaces and migration

- Use `awesome-tdx-finance-toolbox` for the project and repository. Preserve the `tdx-finance-mcp` service ID, existing `tdx_*` tool names, parameter shapes, result semantics and legacy entry paths during the migration.
- Use the shared `createTools(config)` factory in both entry points. Give business arguments and host call metadata separate parameters. Keep catalog tools callable offline, diagnostics on stderr and MCP messages on stdout.
- Read the existing F10 entry, fixed tag, preset and parser before changing a route. Preserve six-digit security codes, market identifiers and the distinction between a valid empty result and an upstream error.
- Use `skills/<skill-id>/SKILL.md` as the portable skill source. When migrating a skill, match its frontmatter name to the directory ID and retain Chinese names and triggers in reader-facing text. Keep helper scripts and references with the skill. Resolve resource paths from the installed skill directory and send generated files to a writable output location.

## Verification and documentation

Use the root `package.json` as the release version for all distributions. Apply the [versioning and migration rules](docs/versioning.md) when selecting a version, synchronizing manifests and updating the changelog.

- Use Node.js 22.16.0 or later. Run `npm ci`, `npm run check` and `npm test`. For distribution changes, run `npm run build` followed by `npm run test:packages`.
- Match the check to the change. Use fixed inputs for parsing and tool contracts. For MCP changes, spawn the server and exercise `initialize`, `tools/list` and `tools/call`. For packaging changes, install the built artifact into a clean host profile and run from outside the checkout.
- The live probe `node tests/run-tests.mjs` contacts TDX and rewrites its reports. Use it when checking upstream behavior. Keep credentials out of tracked files, fixtures and logs. [Probe guide](tests/README.md)
- Keep the default English [README](README.md) and the [Simplified Chinese README](README.zh-CN.md) in sync when setup, tool coverage or support status changes. Record host installation, skill discovery and strategy execution as separate checks. Identify the host version and any required Python or Windows TDX environment when reporting a result.

## Repository assets

Keep project logo source files in the repository-root `assets/` directory. Use lowercase English names with hyphens in the form `<brand>-logo-<variant>.<ext>`. Choose a variant such as `master`, `horizontal`, `stacked` or `icon` as needed. Applications and design documents reference the same source file. Copy the required variant into standalone packages during build or export.

## Git attribution

When Codex contributes to work in a commit it creates or amends, preserve the author and all existing co-author trailers. Include the following trailer as the final line of the commit message, exactly once.

```text
Co-authored-by: Codex <noreply@openai.com>
```
