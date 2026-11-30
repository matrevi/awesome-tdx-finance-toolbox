import { asOptionalString, getEnvVar, normalizeEntry } from "./utils.js";

export function createValidationError(mode, message) {
	return {
		ok: false,
		toolName: "tdx_api_data",
		mode,
		error: {
			kind: "validation",
			message
		}
	};
}

export function ensureRequiredString(name, value) {
	const normalized = asOptionalString(value);
	if (!normalized) throw new Error(`缺少必填参数：${name}`);
	return normalized;
}

export function resolveEndpoint(context, params) {
	return normalizeEntry(params.apiEndpoint) || normalizeEntry(context.apiEndpoint) || normalizeEntry(getEnvVar("TDX_API_DATA_ENDPOINT")) || normalizeEntry(getEnvVar("TDX_API_DATE_ENDPOINT")) || normalizeEntry(getEnvVar("TDX_API_ENDPOINT")) || "http://tdxhub.icfqs.com:7615/TQLEX";
}
