import { appendTdxTokenHeader } from "./config.js";
import { buildHttpErrorMessage } from "./http-error.js";

export const DEFAULT_SCREENER_ENDPOINT = "http://tdxhub.icfqs.com:7615/TQLEX";

const RANG_DESCRIPTIONS = {
	AG: "A股市场",
	JJ: "基金",
	ZS: "指数",
	"ZG-JJJL": "基金经理",
	"GG-GP": "港股"
};

export function getEnvVar(key) {
	try {
		return typeof process !== "undefined" ? process.env?.[key] : void 0;
	} catch {
		return;
	}
}

export function logDebug(logger, message) {
	logger?.debug?.(message);
}

export async function fetchScreener(params, apiEndpoint, tdxApiToken, logger) {
	const requestBody = [{
		message: params.message,
		rang: params.rang ?? "AG",
		pageNo: params.pageNo ?? "1",
		pageSize: params.pageSize ?? "10"
	}];
	const url = `${apiEndpoint}?Entry=JNLPSE:wendaQuery`;
	logDebug(logger, `tdx-finance: 请求选股数据 - message=${params.message}, rang=${params.rang ?? "AG"}`);
	logDebug(logger, `tdx-finance: 请求 URL: ${url}`);
	const startTime = Date.now();
	const response = await fetch(url, {
		method: "POST",
		headers: appendTdxTokenHeader({ "Content-Type": "application/json" }, tdxApiToken),
		body: JSON.stringify(requestBody)
	});
	const elapsedMs = Date.now() - startTime;
	if (!response.ok) {
		logger?.error(`tdx-finance: 选股API请求失败 - status=${response.status}, elapsed=${elapsedMs}ms`);
		throw new Error(await buildHttpErrorMessage(response, "选股API请求失败", logger));
	}
	logger?.info(`tdx-finance: 选股API请求成功 - message=${params.message}, elapsed=${elapsedMs}ms`);
	return response.json();
}

export function jsonResult(payload) {
	return {
		content: [{
			type: "text",
			text: JSON.stringify(payload, null, 2)
		}],
		details: payload
	};
}

function parseScreenerResult(rawData, params, logger) {
	if (!Array.isArray(rawData) || rawData.length < 3) return null;
	const metaRow = rawData[0];
	if (!Array.isArray(metaRow) || metaRow.length < 5) return null;
	const errorCode = Number(metaRow[0]) || 0;
	const errorMsg = String(metaRow[1] || "");
	const totalCount = Number(metaRow[2]) || 0;
	const currentPageCount = Number(metaRow[4]) || 0;
	const headers = rawData[1];
	if (!Array.isArray(headers)) return null;
	const formatFlags = rawData[2];
	const numericColumns = /* @__PURE__ */ new Set();
	if (Array.isArray(formatFlags)) formatFlags.forEach((flag, index) => {
		const parts = String(flag).split("|");
		if (parts.length >= 2 && parts[1] === "9") numericColumns.add(index);
	});
	const dataRows = [];
	for (let i = 3; i < rawData.length; i++) {
		const row = rawData[i];
		if (!Array.isArray(row)) continue;
		const dataObj = {};
		headers.forEach((header, index) => {
			const value = row[index];
			if (numericColumns.has(index) && typeof value === "string") {
				const numValue = parseFloat(value);
				dataObj[header] = isNaN(numValue) ? value : numValue;
			} else dataObj[header] = value ?? "";
		});
		dataRows.push(dataObj);
	}
	const rang = params.rang ?? "AG";
	const result = {
		meta: {
			code: errorCode,
			message: errorMsg,
			total: totalCount,
			currentPageCount,
			pageNo: Number(params.pageNo ?? "1"),
			pageSize: Number(params.pageSize ?? "10"),
			rang,
			rangDescription: RANG_DESCRIPTIONS[rang] || rang,
			query: params.message
		},
		headers,
		data: dataRows,
		summary: `查询"${params.message}"在${RANG_DESCRIPTIONS[rang] || rang}中共找到 ${totalCount} 条记录，当前第 ${params.pageNo ?? "1"} 页，显示 ${currentPageCount} 条`
	};
	logDebug(logger, `tdx-finance: 选股解析完成 - 共${totalCount}条记录`);
	return result;
}

export function formatScreenerResult(rawData, params, logger) {
	const parsed = parseScreenerResult(rawData, params, logger);
	if (!parsed) return {
		content: [{
			type: "text",
			text: `选股查询结果（原始格式）:\n${JSON.stringify(rawData, null, 2)}`
		}],
		details: rawData
	};
	if (parsed.meta.code !== 0) return jsonResult({
		error: parsed.meta.message || "查询失败",
		code: parsed.meta.code,
		params
	});
	const summaryLines = [];
	summaryLines.push(`## ${parsed.summary}`);
	summaryLines.push("");
	if (parsed.data.length > 0) {
		summaryLines.push("| 序号 | 代码 | 名称 | 现价 | 涨跌幅 |");
		summaryLines.push("|------|------|------|------|--------|");
		parsed.data.forEach((row, index) => {
			const pos = row["POS"] ?? index + 1;
			const code = row["sec_code"] ?? "";
			const name = row["sec_name"] ?? "";
			const price = row["now_price"] ?? "-";
			const chg = row["chg"] ?? "-";
			summaryLines.push(`| ${pos} | ${code} | ${name} | ${price} | ${chg}% |`);
		});
		summaryLines.push("");
		summaryLines.push("---");
		summaryLines.push("");
		summaryLines.push("**完整数据:**");
		summaryLines.push("");
		summaryLines.push("```json");
		summaryLines.push(JSON.stringify(parsed, null, 2));
		summaryLines.push("```");
	}
	return {
		content: [{
			type: "text",
			text: summaryLines.join("\n")
		}],
		details: parsed
	};
}
