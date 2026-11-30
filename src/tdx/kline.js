import { appendTdxTokenHeader } from "./config.js";
import { buildHttpErrorMessage } from "./http-error.js";
import { logDebug } from "./market-data.js";

export async function fetchKline(params, apiEndpoint, tdxApiToken, logger) {
	const requestBody = {
		Head: {
			Target: 0,
			CharSet: "UTF8"
		},
		Code: params.code,
		Setcode: Number(params.setcode),
		Period: Number(params.period ?? "0"),
		Startxh: Number(params.startxh ?? "0"),
		WantNum: Number(params.wantNum ?? "100"),
		TQFlag: Number(params.tqFlag ?? "11"),
		MPData: 0,
		HasAttachInfo: Number(params.hasAttachInfo ?? "1"),
		HasLtgb: Number(params.hasLtgb ?? "0"),
		ForRefresh: 0,
		HasIpoPrice: Number(params.hasIpoPrice ?? "0")
	};
	const url = `${apiEndpoint}?Entry=TdxShare.PBFXT`;
	logDebug(logger, `tdx-finance: 请求K线数据 - code=${params.code}, setcode=${params.setcode}, period=${params.period ?? "0"}`);
	logDebug(logger, `tdx-finance: 请求 URL: ${url}`);
	const startTime = Date.now();
	const response = await fetch(url, {
		method: "POST",
		headers: appendTdxTokenHeader({ "Content-Type": "application/json" }, tdxApiToken),
		body: JSON.stringify(requestBody)
	});
	const elapsedMs = Date.now() - startTime;
	if (!response.ok) {
		logger?.error(`tdx-finance: K线API请求失败 - status=${response.status}, elapsed=${elapsedMs}ms`);
		throw new Error(await buildHttpErrorMessage(response, "K线API请求失败", logger));
	}
	logger?.info(`tdx-finance: K线API请求成功 - code=${params.code}, elapsed=${elapsedMs}ms`);
	return response.json();
}

export function formatKlineResult(data, logger) {
	const result = data ?? {};
	const attachInfo = result.AttachInfo;
	const listItem = result.ListItem;
	const summary = [];
	if (attachInfo) {
		const name = String(attachInfo.Name ?? "未知");
		const code = result.Code ? String(result.Code) : "";
		summary.push(code ? `【${name}】${code}` : `【${name}】`);
		if (attachInfo.Now != null && attachInfo.Close != null && Number(attachInfo.Close) !== 0) {
			const change = (Number(attachInfo.Now) - Number(attachInfo.Close)) / Number(attachInfo.Close) * 100;
			const changeStr = change >= 0 ? `+${change.toFixed(2)}%` : `${change.toFixed(2)}%`;
			summary.push(`现价: ${String(attachInfo.Now)} (${changeStr})`);
		}
		if (attachInfo.fHSL != null) summary.push(`换手率: ${String(attachInfo.fHSL)}%`);
	}
	if (listItem && listItem.length > 0) {
		summary.push(`K线数量: ${listItem.length}根`);
		const closes = listItem.map((item) => Number(item.Item?.[5])).filter((v) => Number.isFinite(v));
		if (closes.length >= 2) {
			const firstClose = closes[closes.length - 1];
			const periodChange = (closes[0] - firstClose) / firstClose * 100;
			const periodChangeStr = periodChange >= 0 ? `+${periodChange.toFixed(2)}%` : `${periodChange.toFixed(2)}%`;
			summary.push(`区间涨跌: ${periodChangeStr}`);
		}
		const highs = listItem.map((item) => Number(item.Item?.[3])).filter((v) => Number.isFinite(v));
		const lows = listItem.map((item) => Number(item.Item?.[4])).filter((v) => Number.isFinite(v));
		if (highs.length > 0 && lows.length > 0) {
			const maxHigh = Math.max(...highs);
			const minLow = Math.min(...lows);
			summary.push(`区间最高: ${maxHigh.toFixed(2)}, 最低: ${minLow.toFixed(2)}`);
		}
	}
	if (attachInfo?.Name) logDebug(logger, `tdx-finance: K线格式化结果 - ${String(attachInfo.Name)}(${String(result.Code ?? "")})`);
	return {
		content: [{
			type: "text",
			text: summary.length > 0 ? `${summary.join(" | ")}\n\n详细K线数据:\n${JSON.stringify(data, null, 2)}` : JSON.stringify(data, null, 2)
		}],
		details: data
	};
}
