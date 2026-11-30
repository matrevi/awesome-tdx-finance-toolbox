import { appendTdxTokenHeader } from "./config.js";
import { buildHttpErrorMessage } from "./http-error.js";
import { logDebug } from "./market-data.js";

const RAG_API_URL = "https://ai.icfqs.com:8965/v1/rag-entity-retrieve";

const RANGE_TYPES = {
	AG: "A股",
	"HK-GP": "港股股票",
	"HK-JJ": "港股基金",
	JJ: "基金",
	"MG-GP": "美股",
	ZS: "指数"
};

function getRangeDesc(range) {
	return RANGE_TYPES[range] || range;
}

function formatEntityResult(payload) {
	const lines = [`【${payload.entity_code}】${payload.entity_name}`, `  类型: ${payload.entity_type}${payload.entity_setcode !== void 0 ? ` | setcode: ${payload.entity_setcode}` : ""}`];
	if (payload.aliases && payload.aliases.length > 0) {
		const allAliases = payload.aliases.flatMap((alias) => typeof alias === "string" ? alias.split("|") : [alias]).filter((alias) => String(alias).trim());
		if (allAliases.length > 0) lines.push(`  别名: ${allAliases.slice(0, 5).join(", ")}${allAliases.length > 5 ? "..." : ""}`);
	}
	return lines.join("\n");
}

export async function searchEntities(query, range, tdxApiToken, logger) {
	logDebug(logger, `tdx-finance: 实体检索请求 - query=${query}, range=${range}`);
	const requestBody = { query };
	if (range) requestBody.range = range;
	const response = await fetch(RAG_API_URL, {
		method: "POST",
		headers: appendTdxTokenHeader({ "Content-Type": "application/json" }, tdxApiToken),
		body: JSON.stringify(requestBody)
	});
	if (!response.ok) throw new Error(await buildHttpErrorMessage(response, "实体检索API请求失败", logger));
	const data = await response.json();
	logDebug(logger, `tdx-finance: 实体检索响应 - ${JSON.stringify(data)}`);
	if (!data.retrieved_entities || !Array.isArray(data.retrieved_entities)) return [];
	return data.retrieved_entities;
}

export function formatSearchResult(results, query, range) {
	if (results.length === 0) return { content: [{
		type: "text",
		text: `未找到与"${query}"匹配的${getRangeDesc(range)}实体。请尝试其他关键词。`
	}] };
	const formattedResults = results.map((entity, index) => {
		return `\n${index + 1}. ${formatEntityResult(entity)}`;
	}).join("\n");
	return {
		content: [{
			type: "text",
			text: `${`找到 ${results.length} 个与"${query}"相关的${getRangeDesc(range)}:\n`}${formattedResults}\n\n快速参考: ${results.slice(0, 5).map((r) => `${r.entity_code}(${r.entity_name})`).join(", ")}`
		}],
		details: results.map((r) => ({
			code: r.entity_code,
			name: r.entity_name,
			type: r.entity_type,
			setcode: r.entity_setcode,
			aliases: r.aliases
		}))
	};
}
