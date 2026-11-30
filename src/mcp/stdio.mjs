#!/usr/bin/env node
import { readFileSync } from "node:fs";
import { createInterface } from "node:readline";
import { createTools } from "../tools/index.js";
import { readEnvVar } from "../tdx/config.js";

const { version: SERVER_VERSION } = JSON.parse(
	readFileSync(new URL("../../package.json", import.meta.url), "utf8")
);

// stdout is reserved for MCP messages.
const log = (...args) => process.stderr.write(`[tdx-finance-mcp] ${args.join(" ")}\n`);
const tools = new Map(createTools({
	logger: {
		info: log,
		debug: () => {},
		warn: (...args) => log("WARN:", ...args),
		error: (...args) => log("ERROR:", ...args)
	},
	tdxApiToken: readEnvVar("TDX_API_TOKEN") || readEnvVar("TDX_API_KEY")
}).map((tool) => [tool.name, tool]));
log(`ready: ${tools.size} tools (${[...tools.keys()].join(", ")})`);

// ---- 共享工具执行结果 -> MCP content ----
function toMcpResult(res) {
	if (res == null) return { content: [{ type: "text", text: "(empty)" }] };
	if (typeof res === "string") return { content: [{ type: "text", text: res }] };
	if (Array.isArray(res.content)) {
		return {
			content: res.content.map((c) =>
				typeof c === "string" ? { type: "text", text: c } : { type: c?.type || "text", text: c?.text ?? JSON.stringify(c) }
			),
			...(res.isError ? { isError: true } : {}),
		};
	}
	return { content: [{ type: "text", text: JSON.stringify(res, null, 2) }] };
}

/**
 * 归一化工具 schema：
 * - 严格客户端（如 Trae）要求 inputSchema 根节点 type==="object"；
 *   TypeBox Union（tdx_api_data）根节点是 {anyOf}，需补 type:"object"（其分支均为 object schema，语义不变）。
 * - 超 32KB 的 schema（tdx_api_data 的 anyOf 展开 ~170KB）紧凑化：保留完整路由字典 description，
 *   参数结构换成宽松 object（参数校验由插件内部 execute 的校验/自动推导兜底），
 *   避免 tools/list 单条消息过大被宿主拒绝。
 * - 序列化失败的 schema（循环引用等）退回空 object schema，保证 tools/list 永不因单个工具失败。
 */
const SCHEMA_SIZE_LIMIT = 32 * 1024;

function compactObjectSchema(schema) {
	const properties = new Map();
	for (const variant of schema.anyOf ?? [schema]) {
		for (const [key, definition] of Object.entries(variant.properties ?? {})) {
			if (!properties.has(key)) properties.set(key, definition);
		}
	}
	if (properties.has("mode")) {
		properties.set("mode", {
			type: "string",
			description: "可选参数模板，如 raw。已知结构化路由优先使用自动推导，raw 模式直接使用 params。"
		});
	}
	return {
		type: "object",
		...(schema.description ? { description: schema.description } : {}),
		properties: Object.fromEntries(properties),
		additionalProperties: true
	};
}

function toInputSchema(t) {
	const fallback = { type: "object", properties: {} };
	const s = t.parameters && typeof t.parameters === "object" ? t.parameters : null;
	if (!s) return fallback;
	let json;
	try {
		json = JSON.stringify(s);
	} catch (e) {
		log(`schema of ${t.name} not serializable (${e?.message}); using fallback`);
		return fallback;
	}
	if (json.length > SCHEMA_SIZE_LIMIT) {
		const out = compactObjectSchema(s);
		log(`schema of ${t.name} compacted (${json.length} -> ${JSON.stringify(out).length} bytes)`);
		return out;
	}
	if (s.type !== "object") return { type: "object", ...s };
	return s;
}

function toolList() {
	return Array.from(tools.values()).map((t) => ({
		name: t.name,
		description: t.description || t.label || t.name,
		inputSchema: toInputSchema(t),
	}));
}

async function callTool(name, args, callId) {
	const tool = tools.get(name);
	if (!tool) return { content: [{ type: "text", text: `未知工具: ${name}` }], isError: true };
	try {
		const res = await tool.execute(args ?? {}, { callId: String(callId) });
		return toMcpResult(res);
	} catch (e) {
		log(`tool ${name} failed:`, e?.message || e);
		return { content: [{ type: "text", text: `工具执行失败: ${e?.stack || e}` }], isError: true };
	}
}

// ---- JSON-RPC 消息处理 ----
async function handleMessage(msg, write) {
	// 通知（无 id）: 不响应
	if (msg == null || typeof msg !== "object" || msg.id === undefined || msg.id === null) {
		log("<-", msg?.method || "(unknown notification)");
		return;
	}
	const { id, method, params } = msg;
	log(`<- #${id} ${method}`);

	let result;
	try {
		switch (method) {
			case "initialize": {
				result = {
					protocolVersion: params?.protocolVersion || "2024-11-05",
					capabilities: { tools: { listChanged: false } },
					serverInfo: { name: "tdx-finance-mcp", version: SERVER_VERSION },
				};
				break;
			}
			case "ping":
				result = {};
				break;
			case "tools/list":
				result = { tools: toolList() };
				break;
			case "tools/call": {
				result = await callTool(params?.name, params?.arguments, id);
				break;
			}
			default:
				write({ jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } });
				return;
		}
		// 先验证可序列化；失败则降级为 isError 结果，绝不丢响应
		let payload;
		try {
			payload = { jsonrpc: "2.0", id, result };
			const bytes = JSON.stringify(payload).length;
			log(`-> #${id} ${method} ok (${bytes} bytes)`);
		} catch (e) {
			log(`serialize #${id} ${method} failed:`, e?.message);
			payload = {
				jsonrpc: "2.0",
				id,
				result: { content: [{ type: "text", text: `响应序列化失败: ${e?.message}` }], isError: true },
			};
		}
		write(payload);
	} catch (e) {
		log(`handler ${method} crashed:`, e?.stack || e);
		write({ jsonrpc: "2.0", id, error: { code: -32603, message: String(e?.message || e) } });
	}
}

// ---- stdio 读写循环 ----
const write = (obj) => process.stdout.write(JSON.stringify(obj) + "\n");
const rl = createInterface({ input: process.stdin, terminal: false });
rl.on("line", (line) => {
	const s = line.trim();
	if (!s) return;
	let msg;
	try { msg = JSON.parse(s); } catch { log("bad json line:", s.slice(0, 120)); return; }
	handleMessage(msg, write).catch((e) => log("dispatch error:", e?.stack || e));
});
process.on("SIGINT", () => process.exit(0));
