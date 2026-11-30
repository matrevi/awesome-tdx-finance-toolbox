import { appendTdxTokenHeader } from "../../config.js";
import { asOptionalString, getEnvVar } from "./utils.js";

function resolveAuthValue(directValue, envName) {
	const direct = asOptionalString(directValue);
	if (direct) return {
		value: direct,
		source: "direct"
	};
	const envKey = asOptionalString(envName);
	if (envKey) {
		const envValue = asOptionalString(getEnvVar(envKey));
		if (envValue) return {
			value: envValue,
			source: "env",
			env: envKey
		};
		return {
			source: "env",
			env: envKey
		};
	}
	return { source: "none" };
}

export function resolveAuthHeaders(auth, tdxApiToken) {
	if (!auth || auth.mode === "none") return {
		headers: {},
		summary: {
			mode: "none",
			source: "none"
		}
	};
	if (auth.mode === "tdx") return {
		headers: appendTdxTokenHeader({}, tdxApiToken),
		summary: {
			mode: auth.mode,
			headerName: "token",
			source: "direct"
		}
	};
	const resolved = resolveAuthValue(auth.value, auth.env);
	const value = resolved.value;
	if (!value) throw new Error(auth.env ? `Cannot read auth header ${auth.headerName} from env ${auth.env}.` : `Missing auth header ${auth.headerName}. Provide auth.value or auth.env.`);
	return {
		headers: { [auth.headerName]: value },
		summary: {
			mode: auth.mode,
			headerName: auth.headerName,
			source: resolved.source,
			env: resolved.env
		}
	};
}
