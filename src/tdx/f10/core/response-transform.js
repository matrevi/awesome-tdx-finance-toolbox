import { buildTablesFromResultSetSpecs, transformWithResultSetSpecs } from "./result-sets.js";
import { isPlainObject, isStringRecord } from "./utils.js";
import { readRawCacheInfo } from "../domains/shared.js";
import { BUILTIN_PRESET_NAME_SET, PRESET_REGISTRY } from "../presets/registry.js";

export const RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE = "{\"kind\":\"preset\",\"preset\":\"income_statement\"}";

function isResultSetLayout(value) {
	return value === "record" || value === "table";
}

function isResultSetTransformSpec(value) {
	if (!isPlainObject(value) || typeof value.name !== "string" || !value.name.trim()) return false;
	if (value.resultSetKey !== void 0 && typeof value.resultSetKey !== "string") return false;
	const indexValue = value.index;
	if (indexValue !== void 0 && (typeof indexValue !== "number" || !Number.isFinite(indexValue) || indexValue < 0 || !Number.isInteger(indexValue))) return false;
	if (value.fieldMap !== void 0 && !isStringRecord(value.fieldMap)) return false;
	if (value.headers !== void 0 && (!Array.isArray(value.headers) || value.headers.some((header) => typeof header !== "string"))) return false;
	if (value.layout !== void 0 && !isResultSetLayout(value.layout)) return false;
	const maxRowsValue = value.maxRows;
	if (maxRowsValue !== void 0 && (typeof maxRowsValue !== "number" || !Number.isFinite(maxRowsValue) || maxRowsValue < 0 || !Number.isInteger(maxRowsValue))) return false;
	return true;
}

function isResponseTransformParams(value) {
	if (!isPlainObject(value) || typeof value.kind !== "string") return false;
	if (value.kind === "preset") return typeof value.preset === "string" && BUILTIN_PRESET_NAME_SET.has(value.preset);
	if (value.kind === "result-sets") return (value.parserName === void 0 || typeof value.parserName === "string") && Array.isArray(value.resultSets) && value.resultSets.length > 0 && value.resultSets.every((spec) => isResultSetTransformSpec(spec));
	return false;
}

export function normalizeResponseTransform(value) {
	if (value === void 0 || value === null) return;
	const parsedValue = typeof value === "string" ? (() => {
		const trimmed = value.trim();
		if (!trimmed) return;
		try {
			return JSON.parse(trimmed);
		} catch {
			throw new Error(`responseTransform 必须是 JSON 对象，或可解析的 JSON 字符串。例如 ${RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE}。更推荐直接传对象。`);
		}
	})() : value;
	if (parsedValue === void 0) return;
	if (!isResponseTransformParams(parsedValue)) throw new Error(`responseTransform 格式无效。请传 JSON 对象，或可解析的 JSON 字符串，例如 ${RESPONSE_TRANSFORM_DIRECT_OBJECT_EXAMPLE}。`);
	return parsedValue;
}

function transformPresetResponse(preset, rawData, request) {
	const definition = PRESET_REGISTRY[preset];
	if (!definition) return;
	if (definition.transform) return definition.transform(rawData, request);
	return transformWithResultSetSpecs(preset, rawData, definition.specs ?? [], definition.summary, request);
}

export function transformResponseData(rawData, responseTransform, request) {
	if (!responseTransform) return;
	if (responseTransform.kind === "preset") return transformPresetResponse(responseTransform.preset, rawData, request);
	const tables = buildTablesFromResultSetSpecs(rawData, responseTransform.resultSets);
	if (tables.length === 0) return;
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	return {
		parser: responseTransform.parserName?.trim() || "result_sets",
		tables,
		hitCache,
		errorCode
	};
}
