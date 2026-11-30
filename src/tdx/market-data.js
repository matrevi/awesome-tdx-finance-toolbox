export const DEFAULT_API_ENDPOINT = "http://tdxhub.icfqs.com:7615/TQLEX";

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
