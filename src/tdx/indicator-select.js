import { appendTdxTokenHeader } from "./config.js";
import { buildHttpErrorMessage } from "./http-error.js";

export const DEFAULT_INDICATOR_SELECT_ENDPOINT = "http://tdxhub.icfqs.com:7615/TQLEX";

export const VALID_RANGES = [
	"AG",
	"ZS",
	"JJ"
];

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

export function jsonResult(payload) {
	return {
		content: [{
			type: "text",
			text: JSON.stringify(payload, null, 2)
		}],
		details: payload
	};
}

export async function fetchIndicatorSelect(params, apiEndpoint, tdxApiToken, logger) {
	const requestBody = {
		message: params.message,
		rang: params.rang ?? "AG"
	};
	const url = `${apiEndpoint}?Entry=NLPSE:InfoSelectV2`;
	logDebug(logger, `tdx-finance: 请求金融指标查询 - message=${params.message}, rang=${params.rang ?? "AG"}`);
	logDebug(logger, `tdx-finance: 请求 URL: ${url}`);
	const startTime = Date.now();
	const response = await fetch(url, {
		method: "POST",
		headers: appendTdxTokenHeader({ "Content-Type": "application/json" }, tdxApiToken),
		body: JSON.stringify(requestBody)
	});
	const elapsedMs = Date.now() - startTime;
	if (!response.ok) {
		logger?.error(`tdx-finance: 金融指标查询API请求失败 - status=${response.status}, elapsed=${elapsedMs}ms`);
		throw new Error(await buildHttpErrorMessage(response, "金融指标查询API请求失败", logger));
	}
	logger?.info(`tdx-finance: 金融指标查询API请求成功 - message=${params.message}, elapsed=${elapsedMs}ms`);
	return response.json();
}

export function formatIndicatorSelectResult(data) {
	return {
		content: [{
			type: "text",
			text: JSON.stringify(data, null, 2)
		}],
		details: data
	};
}
