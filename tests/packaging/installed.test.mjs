import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { cpSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../../", import.meta.url));
const dist = join(root, "dist");
const project = "awesome-tdx-finance-toolbox";
const json = file => JSON.parse(readFileSync(file, "utf8"));
const pkg = json(join(root, "package.json"));
const expectedSkills = readdirSync(join(root, "skills"), { withFileTypes: true })
  .filter(entry => entry.isDirectory()).map(entry => entry.name).sort();

function sandbox(t) {
  const cwd = mkdtempSync(join(tmpdir(), "tdx package "));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  return cwd;
}

function assertPayload(pluginRoot, entry, cwd) {
  const names = readdirSync(join(pluginRoot, "skills"), { withFileTypes: true })
    .filter(item => item.isDirectory()).map(item => item.name).sort();
  assert.deepEqual(names, expectedSkills);
  for (const id of names) {
    const skillFile = join("skills", id, "SKILL.md");
    assert.ok(readFileSync(join(pluginRoot, skillFile)).equals(readFileSync(join(root, skillFile))),
      `Packaged ${id} differs from its source. Rebuild the release before testing.`);
  }
  const env = { ...process.env };
  delete env.TDX_API_KEY;
  delete env.TDX_API_TOKEN;
  delete env.NODE_PATH;
  const requests = [
    { id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "package-test", version: "1" } } },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    { id: 3, method: "tools/call", params: { name: "tdx_index_list", arguments: { group: "宽基规模" } } },
  ];
  const run = spawnSync(process.execPath, [entry], {
    cwd, env, encoding: "utf8", timeout: 10000,
    input: requests.map(message => JSON.stringify({ jsonrpc: "2.0", ...message })).join("\n") + "\n"
  });
  assert.equal(run.status, 0, run.error?.message || run.stderr);
  const replies = new Map(run.stdout.trim().split("\n").map(line => {
    const message = JSON.parse(line);
    return [message.id, message.result];
  }));
  assert.equal(replies.get(1).serverInfo.version, pkg.version);
  assert.equal(replies.get(2).tools.length, 8);
  assert.match(replies.get(3).content[0].text, /50\/100/);
}

for (const [host, config] of [["codex", ".mcp.json"], ["claude-code", ".mcp.json"], ["antigravity", "mcp_config.json"]]) {
  test(host + " payload launches from its installed location", t => {
    const cwd = sandbox(t);
    const installed = join(cwd, "installed plugin");
    cpSync(join(dist, host, "plugins", project), installed, { recursive: true });
    const server = json(join(installed, config)).mcpServers["tdx-finance-mcp"];
    assert.equal(server.command, "node");
    const target = server.args[0].replace(/^\$\{(?:CLAUDE_)?PLUGIN_ROOT\}\//, "");
    assertPayload(installed, join(installed, target), cwd);
  });
}

for (const [name, archive] of [
  [pkg.name, "tdx-tdx-finance-mcp"],
  ["dsh-tdx-finance-toolbox", "dsh-tdx-finance-toolbox"],
]) {
  test("offline npm installation of " + name, t => {
    const cwd = sandbox(t);
    const tar = join(dist, archive + "-" + pkg.version + ".tgz");
    const destination = join(cwd, "fresh project");
    mkdirSync(destination);
    const npmCli = process.env.npm_execpath;
    assert.ok(npmCli && /^npm(-cli)?\.(c?js)$/.test(basename(npmCli)), "Run via npm run test:packages");
    const run = spawnSync(process.execPath, [npmCli, "install", "--offline", "--ignore-scripts", "--no-audit", "--no-fund", "--no-save", tar], {
      cwd: destination, encoding: "utf8", timeout: 45000,
      env: { ...process.env, npm_config_cache: join(cwd, "empty npm cache") }
    });
    assert.equal(run.status, 0, run.error?.message || run.stderr);
    const installed = join(destination, "node_modules", name);
    const manifest = json(join(installed, "package.json"));
    assert.equal(manifest.version, pkg.version);
    const entry = manifest.bin?.["tdx-finance-mcp"] ?? "src/mcp/stdio.mjs";
    assertPayload(installed, join(installed, entry), cwd);
  });
}
