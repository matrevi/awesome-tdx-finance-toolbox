import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { createInterface } from "node:readline";

assert.ok(process.env.CODEX_HOME, "Run with the isolated CODEX_HOME in the host smoke guide");
const host = spawn("codex", ["app-server", "--listen", "stdio://"], {
  stdio: ["pipe", "pipe", "inherit"],
});
const stdout = createInterface({ input: host.stdout });
const cwd = process.cwd();
let id = 0;
let pending;

const send = message => host.stdin.write(JSON.stringify(message) + "\n");
host.on("error", error => pending?.reject(error));
host.on("exit", code => pending?.reject(new Error(`Codex app-server exited (${code})`)));
stdout.on("line", line => {
  const response = JSON.parse(line);
  if (response.id !== pending?.id || response.method) return;
  if (response.error) pending.reject(new Error(response.error.message));
  else pending.resolve(response.result);
});

async function request(method, params) {
  const requestId = ++id;
  let timeout;
  try {
    return await new Promise((resolve, reject) => {
      timeout = setTimeout(() => reject(new Error(`Timed out waiting for ${method}`)), 30000);
      pending = { id: requestId, resolve, reject };
      send({ id: requestId, method, params });
    });
  } finally {
    clearTimeout(timeout);
    pending = undefined;
  }
}

try {
  await request("initialize", {
    clientInfo: { name: "tdx-native-smoke", version: "1" },
    capabilities: { experimentalApi: true },
  });
  send({ method: "initialized" });
  const catalog = await request("skills/list", { cwds: [cwd], forceReload: true });
  const skills = catalog.data.flatMap(item => item.skills).filter(skill =>
    skill.path.includes("awesome-tdx-finance-toolbox") && skill.name.includes("tdx-"));
  assert.equal(skills.length, 48, "expected 48 installed TDX skills");
  assert.ok(skills.some(skill => skill.enabled && skill.name.endsWith("tdx-company-info")),
    "expected the company skill to be enabled");

  const { thread } = await request("thread/start", {
    cwd,
    ephemeral: true,
    approvalPolicy: "never",
    sandbox: "read-only",
  });
  const statuses = await request("mcpServerStatus/list", { threadId: thread.id, limit: 100 });
  const server = statuses.data.find(status => status.tools.tdx_index_list);
  assert.equal(Object.keys(server?.tools ?? {}).length, 8, "expected eight registered MCP tools");
  console.log("TDX smoke: 48 skills; tdx-company-info enabled; eight MCP tools");

  async function call(tool, args) {
    const result = await request("mcpServer/tool/call", {
      threadId: thread.id,
      server: server.name,
      tool,
      arguments: args,
    });
    assert.ok(!result.isError, `${tool} call failed`);
    return result.content.map(block => block.text ?? "").join("\n");
  }

  const full = await call("tdx_index_list", {});
  const filtered = await call("tdx_index_list", { group: "宽基规模" });
  assert.match(full, /100\/100/);
  assert.match(filtered, /50\/100/);
  const rows = filtered.trim().split("\n").slice(1);
  assert.equal(rows.length, 50);
  assert.ok(rows.every(row => row.endsWith("[宽基规模]")), "unexpected group in filtered result");
  console.log("TDX smoke: 100 full indices, 50 宽基规模 indices");

  if (process.env.TDX_SMOKE_LIVE === "1") {
    const overview = await call("tdx_api_data", {
      entry: "TdxSharePCCW.tdxf10_gg_zxts",
      code: "000001",
      fixedTag: "gsgy",
      timeoutMs: 12000,
    });
    assert.ok(overview.includes("status=200") && overview.includes("平安银行 (000001)") &&
      overview.includes('"business_overview"'), "missing 000001 company overview evidence");
    console.log("TDX smoke: live F10 returned 平安银行 (000001) and business_overview");
  }
} finally {
  host.kill();
}
