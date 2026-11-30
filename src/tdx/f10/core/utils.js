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

export function isPlainObject(value) {
	return !!value && typeof value === "object" && !Array.isArray(value);
}

export function isResultSet(value) {
	return isPlainObject(value);
}

export function isResultSetResponse(value) {
	return isPlainObject(value);
}

export function asOptionalString(value) {
	return typeof value === "string" && value.trim() !== "" ? value.trim() : void 0;
}

export function isStringRecord(value) {
	return isPlainObject(value) && Object.values(value).every((entry) => typeof entry === "string");
}

export function asNonNegativeIntegerString(value, fallback) {
	if (typeof value === "number" && Number.isFinite(value) && value >= 0) return Math.trunc(value).toString();
	if (typeof value === "string" && value.trim() !== "") {
		const trimmed = value.trim();
		if (/^\d+$/.test(trimmed)) return trimmed;
	}
	return fallback;
}

export function normalizeDate(value) {
	const text = asOptionalString(value);
	if (!text) return;
	const compact = text.replace(/[^\d]/g, "");
	if (/^\d{8}$/.test(compact)) return compact;
	return text;
}

export function normalizeEntry(value) {
	return asOptionalString(value);
}
