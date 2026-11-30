import { ensureRequiredString } from "./core/errors.js";
import { normalizeResponseTransform } from "./core/response-transform.js";
import { resolveStructuredRoute } from "./routes/registry.js";

function normalizePresetResponseTransform(responseTransform, preset) {
	if (responseTransform) return responseTransform;
	if (!preset) return;
	return {
		kind: "preset",
		preset
	};
}

export function normalizeTdxApiDataToolParams(params) {
	const responseTransform = normalizeResponseTransform(params.responseTransform);
	const entry = ensureRequiredString("entry", params.entry);
	if (params.mode === "raw") return {
		...params,
		responseTransform
	};
	const resolvedRoute = resolveStructuredRoute(entry, params);
	if (resolvedRoute) return {
		...params,
		mode: resolvedRoute.mode,
		responseTransform: normalizePresetResponseTransform(responseTransform, resolvedRoute.preset)
	};
	if (!params.mode) throw new Error(`entry ${entry} 未纳入自动推导规则，请显式传 mode。`);
	return {
		...params,
		responseTransform
	};
}
