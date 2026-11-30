export function readEnvVar(name) {
	try {
		const value = typeof process !== "undefined" ? process.env?.[name] : void 0;
		return typeof value === "string" && value.trim() ? value.trim() : void 0;
	} catch {
		return;
	}
}

export function appendTdxTokenHeader(headers, tdxApiToken) {
	if (!tdxApiToken) return headers;
	return {
		...headers,
		token: tdxApiToken
	};
}
