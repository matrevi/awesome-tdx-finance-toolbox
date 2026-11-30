import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import test from "node:test";
import { fileURLToPath } from "node:url";
import plugin from "../index.js";
import { createTools } from "../src/tools/index.js";

const manifest = JSON.parse(readFileSync(new URL("../openclaw.plugin.json", import.meta.url)));
const pkg = JSON.parse(readFileSync(new URL("../package.json", import.meta.url)));
const names = manifest.tools.map(({ name }) => name).sort();
const logger = { info() {}, warn() {}, error() {}, debug() {} };

test("catalog filters through the shared registry and the OpenClaw callback", async () => {
  const registry = createTools({});
  const registered = [];
  plugin.register({ logger, pluginConfig: {}, registerTool(tool) { registered.push(tool); } });
  assert.equal(names.length, 8);
  assert.deepEqual([...manifest.contracts.tools].sort(), names);
  for (const tools of [registry, registered]) {
    assert.deepEqual(tools.map(t => t.name).sort(), names);
    const call = (name, args) => {
      const tool = tools.find(t => t.name === name);
      return tools === registered ? tool.execute("host-id", args) : tool.execute(args);
    };
    const all = (await call("tdx_index_list", {})).details;
    const broad = (await call("tdx_index_list", { group: "宽基规模" })).details;
    assert.equal(all.length, 100);
    assert.deepEqual(broad, all.filter(row => row.group === "宽基规模"));
    assert.ok(broad.length > 0 && broad.length < all.length);
    const industries = (await call("tdx_industry_list", {})).details;
    assert.equal(industries.length, 503);
    const coal = (await call("tdx_industry_list", { level: "1", search: "煤炭" })).details;
    assert.deepEqual(coal.map(row => row.code), ["881001"]);
  }
});

test("legacy stdio entry from an unrelated working directory", () => {
  const messages = [
    { id: 1, method: "initialize", params: { protocolVersion: "2024-11-05", capabilities: {}, clientInfo: { name: "test", version: "1" } } },
    { method: "notifications/initialized" },
    { id: 2, method: "tools/list" },
    { id: 3, method: "tools/call", params: { name: "tdx_index_list", arguments: { group: "宽基规模" } } },
    { id: 4, method: "tools/call", params: { name: "missing", arguments: {} } }
  ];
  const env = { ...process.env };
  delete env.TDX_API_KEY;
  delete env.TDX_API_TOKEN;
  const result = spawnSync(process.execPath, [fileURLToPath(new URL("../mcp-stdio.mjs", import.meta.url))], {
    env, cwd: tmpdir(), timeout: 10000, encoding: "utf8",
    input: messages.map(msg => JSON.stringify({ jsonrpc: "2.0", ...msg })).join("\n") + "\n"
  });
  assert.equal(result.status, 0, result.error?.message || result.stderr);
  const replies = new Map(result.stdout.trim().split("\n").map(line => {
    const msg = JSON.parse(line);
    return [msg.id, msg.result];
  }));
  assert.equal(replies.size, 4);
  assert.deepEqual(replies.get(1).serverInfo, { name: "tdx-finance-mcp", version: pkg.version });
  assert.deepEqual(replies.get(2).tools.map(t => t.name).sort(), names);
  assert.ok(replies.get(2).tools.every(t => t.inputSchema.type === "object"));
  const f10 = replies.get(2).tools.find(tool => tool.name === "tdx_api_data").inputSchema;
  assert.ok(f10.properties.params && f10.properties.responseTransform);
  assert.ok(JSON.stringify(f10).length < 32 * 1024);
  assert.match(replies.get(3).content[0].text, /50\/100/);
  assert.equal(replies.get(4).isError, true);
});

test("F10 company overview preserves the requested route, code and transformed business field", async t => {
  const entry = "TdxSharePCCW.tdxf10_gg_zxts";
  const data = { ErrorCode: 0, ResultSets: [
    { ResultSetKey: "table1", ColName: ["T017"], Content: [["fixture business"]] }
  ] };
  let sent;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    sent = { url: new URL(url), body: JSON.parse(options.body), headers: new Headers(options.headers) };
    return Response.json(data);
  });
  const tools = createTools({ tdxApiToken: "fixture-credential", apiEndpoint: "http://example.invalid/TQLEX", logger });
  const f10 = tools.find(t => t.name === "tdx_api_data");
  const result = await f10.execute({ entry, code: "000001", fixedTag: "gsgy" });
  assert.equal(sent.url.searchParams.get("Entry"), entry);
  assert.equal(sent.url.hostname, "example.invalid");
  assert.deepEqual(sent.body.Params.slice(0, 2), ["000001", "gsgy"]);
  assert.equal(sent.headers.get("token"), "fixture-credential");
  assert.equal(result.details.ok, true);
  const table = result.details.response.transformed.tables.find(table => table.name === "business_overview");
  assert.equal(table.rows[0]["主营业务"], "fixture business");
});

test("quotes and K-line preserve wire code, market, period and adjustment", async t => {
  const sent = [];
  t.mock.method(globalThis, "fetch", async (url, options) => {
    const entry = new URL(url).searchParams.get("Entry");
    sent.push({ entry, ...JSON.parse(options.body) });
    if (entry === "TdxShare.PBHQInfo") return Response.json({ BaseInfo: { Code: "000001", Name: "fixture" }, HQInfo: { Now: 11, Close: 10 } });
    return Response.json({ Code: "000001", ListItem: [] });
  });
  const registry = createTools({ logger });
  const quote = await registry.find(t => t.name === "tdx_quotes").execute({ code: "000001", setcode: 0 });
  assert.match(quote.content[0].text, /10\.00%/);
  await registry.find(t => t.name === "tdx_kline").execute({ code: "000001", setcode: 0, period: "4", tqFlag: "1", wantNum: "30" });
  assert.deepEqual(sent.map(x => [x.entry, x.Code, x.Setcode]), [
    ["TdxShare.PBHQInfo", "000001", "0"], ["TdxShare.PBFXT", "000001", 0]
  ]);
  assert.deepEqual([sent[1].Period, sent[1].TQFlag, sent[1].WantNum], [4, 1, 30]);
});
