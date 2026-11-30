import assert from "node:assert/strict";
import { setTimeout as delay } from "node:timers/promises";

export const inject = ["tools", "skills"];

export async function apply(ctx) {
  try {
    await run(ctx);
    process.exit(0);
  } catch (error) {
    console.error("TDX smoke failed:", error.message);
    process.exit(1);
  }
}

async function run(ctx) {
  const view = { cwd: process.cwd() };
  const skills = (await ctx.skills.list(view)).filter(skill => skill.name.startsWith("tdx-"));
  assert.equal(skills.length, 48, "expected 48 installed TDX skills");
  const company = await ctx.skills.get("tdx-company-info", view);
  assert.equal(company?.name, "tdx-company-info", "expected the registry to load the company skill");

  const prefix = "mcp__tdx-finance-mcp__";
  let names = [];
  for (let attempt = 0; attempt < 60; attempt++) {
    names = ctx.tools.schemas().map(tool => tool.name).filter(name => name.startsWith(prefix));
    if (names.length === 8) break;
    await delay(100);
  }
  assert.equal(names.length, 8, "expected eight registered MCP tools");
  console.log("TDX smoke: 48 skills; loaded tdx-company-info; eight MCP tools");

  async function call(id, tool, args) {
    const { results } = await ctx.tools.execute({
      calls: [{ type: "tool-call", id, name: prefix + tool, arguments: JSON.stringify(args) }],
      signal: AbortSignal.timeout(15000),
    });
    const result = results[0]?.result;
    assert.equal(result?.isError, false, `${tool} call failed`);
    return result.content.map(block => block.text ?? "").join("\n");
  }

  const full = await call("full", "tdx_index_list", {});
  const filtered = await call("filtered", "tdx_index_list", { group: "宽基规模" });
  assert.match(full, /100\/100/);
  assert.match(filtered, /50\/100/);
  const rows = filtered.trim().split("\n").slice(1);
  assert.equal(rows.length, 50);
  assert.ok(rows.every(row => row.endsWith("[宽基规模]")), "unexpected group in filtered result");
  console.log("TDX smoke: 100 full indices, 50 宽基规模 indices");

  if (process.env.TDX_SMOKE_LIVE === "1") {
    const overview = await call("company", "tdx_api_data", {
      entry: "TdxSharePCCW.tdxf10_gg_zxts",
      code: "000001",
      fixedTag: "gsgy",
      timeoutMs: 12000,
    });
    assert.ok(overview.includes("status=200") && overview.includes("平安银行 (000001)") &&
      overview.includes('"business_overview"'), "missing 000001 company overview evidence");
    console.log("TDX smoke: live F10 returned 平安银行 (000001) and business_overview");
  }
}
