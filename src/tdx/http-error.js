function compactErrorText(text) {
	return text.replace(/\s+/g, " ").trim();
}

function stringifyErrorPayload(payload) {
	if (typeof payload === "string") return compactErrorText(payload) || void 0;
	if (payload && typeof payload === "object") {
		const record = payload;
		const candidates = [
			record.error,
			record.message,
			record.msg,
			record.errmsg,
			record.errMsg,
			record.detail,
			record.reason,
			record.description
		];
		for (const candidate of candidates) if (typeof candidate === "string") {
			const normalized = compactErrorText(candidate);
			if (normalized) return normalized;
		}
	}
	try {
		return compactErrorText(JSON.stringify(payload));
	} catch {
		return;
	}
}

export async function buildHttpErrorMessage(response, prefix, logger) {
	const rawText = await response.text();
	const normalizedText = compactErrorText(rawText);
	let reason = normalizedText;
	if (normalizedText) try {
		reason = stringifyErrorPayload(JSON.parse(rawText)) ?? normalizedText;
	} catch {
		reason = normalizedText;
	}
	if (reason) logger?.debug?.(`tdx-finance: HTTP error response body - status=${response.status}, body=${reason}`);
	return reason ? `${prefix}: ${response.status} ${response.statusText} | reason: ${reason}` : `${prefix}: ${response.status} ${response.statusText}`;
}
