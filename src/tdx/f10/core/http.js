import { appendTdxTokenHeader } from "../../config.js";
import { logDebug } from "./utils.js";

export const DEFAULT_TIMEOUT_MS = 45e3;

function parseResponseBody(rawText, contentType) {
	const trimmed = rawText.trim();
	if (!trimmed) return {
		bodyType: "empty",
		data: null
	};
	if ((contentType || "").toLowerCase().includes("json") || trimmed.startsWith("{") || trimmed.startsWith("[")) try {
		return {
			bodyType: "json",
			data: JSON.parse(trimmed)
		};
	} catch {
		return {
			bodyType: "text",
			data: trimmed,
			rawText: trimmed
		};
	}
	return {
		bodyType: "text",
		data: trimmed,
		rawText: trimmed
	};
}

export async function postInternalApi(args) {
	const url = new URL(args.endpoint);
	url.searchParams.set("Entry", args.request.entry);
	const controller = new AbortController();
	const timeout = setTimeout(() => controller.abort(), args.timeoutMs);
	const abortHandler = () => controller.abort();
	if (args.signal) args.signal.addEventListener("abort", abortHandler);
	try {
		logDebug(args.logger, `tdx-finance: tdx_api_data request - mode=${args.request.mode}, entry=${args.request.entry}, url=${url.toString()}`);
		logDebug(args.logger, `tdx-finance: tdx_api_data request body - ${JSON.stringify(args.request.requestBody)}`);
		const startedAt = Date.now();
		const response = await fetch(url.toString(), {
			method: "POST",
			headers: appendTdxTokenHeader({
				"Content-Type": "application/json",
				...args.auth.headers
			}, args.tdxApiToken),
			body: JSON.stringify(args.request.requestBody),
			signal: controller.signal
		});
		const rawText = await response.text();
		const elapsedMs = Date.now() - startedAt;
		const contentType = response.headers.get("content-type");
		const responseContentType = contentType ?? void 0;
		return {
			url: url.toString(),
			elapsedMs,
			response: {
				ok: response.ok,
				status: response.status,
				statusText: response.statusText,
				contentType: responseContentType,
				parsedBody: parseResponseBody(rawText, contentType)
			}
		};
	} finally {
		clearTimeout(timeout);
		if (args.signal) args.signal.removeEventListener("abort", abortHandler);
	}
}
