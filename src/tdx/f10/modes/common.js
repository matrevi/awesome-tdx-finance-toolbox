import { Type } from "@sinclair/typebox";
import { DEFAULT_TIMEOUT_MS } from "../core/http.js";
import { RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE } from "../core/response-transform.js";
import { BUILTIN_PRESET_NAMES } from "../presets/registry.js";

export function buildResolvedModeRequest(mode, entry, paramsArray, normalizedRequest) {
	return {
		mode,
		entry,
		paramsArray,
		normalizedRequest: {
			mode,
			entry,
			...normalizedRequest
		},
		requestBody: { Params: paramsArray }
	};
}

const PRESET_NAMES = [...BUILTIN_PRESET_NAMES];

const RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE_TEXT = RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE;

export const ApiPrimitiveSchema = Type.Union([
	Type.String(),
	Type.Number(),
	Type.Boolean(),
	Type.Null()
], { description: "Single upstream parameter value. Internal TQLEX APIs usually accept JSON scalar values only." });

const AuthSchema = Type.Union([
	Type.Object({ mode: Type.Literal("none", { description: "Do not attach auth headers." }) }, { additionalProperties: false }),
	Type.Object({ mode: Type.Literal("tdx", { description: "Use plugin-configured TDX API token via the token header." }) }, { additionalProperties: false }),
	Type.Object({
		mode: Type.Literal("header", { description: "Send auth using a custom request header." }),
		headerName: Type.String({ description: "Custom auth header name, for example X-API-Key." }),
		value: Type.Optional(Type.String({ description: "Direct header value. If both value and env are provided, value wins." })),
		env: Type.Optional(Type.String({ description: "Read header value from the specified environment variable." }))
	}, { additionalProperties: false })
], { description: "Optional auth config. Sensitive token values are not echoed in results." });

const ResultSetTransformSpecSchema = Type.Object({
	name: Type.String({ description: "Name of the transformed result set, for example overview or consensus_timeline." }),
	resultSetKey: Type.Optional(Type.String({ description: "Match by ResultSetKey in the upstream response." })),
	index: Type.Optional(Type.Number({
		minimum: 0,
		description: "Match by result-set index. 0 means the first result set."
	})),
	fieldMap: Type.Optional(Type.Record(Type.String(), Type.String(), { description: "Field-name mapping, for example defdate -> forecastEndDate." })),
	headers: Type.Optional(Type.Array(Type.String(), { description: "Preferred display order for fields." })),
	layout: Type.Optional(Type.Union([Type.Literal("record"), Type.Literal("table")], { description: "record treats the result as records; table treats it as a table." })),
	maxRows: Type.Optional(Type.Number({
		minimum: 1,
		description: "Suggested max row count for display, returned as metadata only."
	}))
}, { additionalProperties: false });

const PresetLiteralSchemas = PRESET_NAMES.map((preset) => Type.Literal(preset));

const ResponseTransformSchema = Type.Union([Type.Object({
	kind: Type.Literal("preset", { description: "Use a built-in response transform preset." }),
	preset: Type.Union(PresetLiteralSchemas, { description: "Built-in transform presets for supported TDX result formats." })
}, { additionalProperties: false }), Type.Object({
	kind: Type.Literal("result-sets", { description: "Custom ResultSets transform rules." }),
	parserName: Type.Optional(Type.String({ description: "Transformer name. Defaults to result_sets." })),
	resultSets: Type.Array(ResultSetTransformSpecSchema, {
		minItems: 1,
		description: "Array of result-set transform rules."
	})
}, { additionalProperties: false })], { description: `Optional response transform rules. Prefer passing a JSON object directly. Example: responseTransform=${RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE_TEXT}.` });

const ResponseTransformInputSchema = Type.Union([ResponseTransformSchema, Type.String({ description: `Compatibility mode for stringified JSON. Prefer a direct JSON object. Example: "${RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE_TEXT}".` })], { description: "Optional response transform rules. Prefer passing a JSON object directly. Stringified JSON is parsed when possible." });

export const CommonOptionProperties = {
	apiEndpoint: Type.Optional(Type.String({ description: "Override the default endpoint for this call only." })),
	timeoutMs: Type.Optional(Type.Number({
		minimum: 1e3,
		default: DEFAULT_TIMEOUT_MS,
		description: `Request timeout in milliseconds. Default: ${DEFAULT_TIMEOUT_MS}.`
	})),
	auth: Type.Optional(AuthSchema),
	responseTransform: Type.Optional(ResponseTransformInputSchema)
};
