import { transformResponseData } from "./core/response-transform.js";

export function buildSuccessResult(args) {
	const transformed = args.response.parsedBody.bodyType === "json" ? transformResponseData(args.response.parsedBody.data, args.responseTransform, args.request.normalizedRequest) : void 0;
	const responseData = transformed ? void 0 : args.response.parsedBody.data;
	return {
		ok: args.response.ok,
		toolName: "tdx_api_data",
		mode: args.request.mode,
		entry: args.request.entry,
		endpoint: args.endpoint,
		request: {
			normalized: args.request.normalizedRequest,
			body: args.request.requestBody,
			auth: args.auth.summary,
			responseTransform: args.responseTransform
		},
		response: {
			ok: args.response.ok,
			status: args.response.status,
			statusText: args.response.statusText,
			contentType: args.response.contentType,
			bodyType: args.response.parsedBody.bodyType,
			data: responseData,
			transformed
		},
		elapsedMs: args.elapsedMs,
		error: args.response.ok ? void 0 : {
			kind: "http",
			message: `HTTP ${args.response.status} ${args.response.statusText}`
		}
	};
}
