import { isResultSet, isResultSetResponse } from "./utils.js";
import { mapResultRow, readRawCacheInfo, resultSetToRows, transformArrayPayload } from "../domains/shared.js";

function findResultSetBySpec(resultSets, spec, fallbackIndex) {
	if (spec.resultSetKey) {
		const byKey = resultSets.find((item) => item.ResultSetKey === spec.resultSetKey);
		if (byKey) return byKey;
	}
	const candidate = resultSets[spec.index ?? fallbackIndex];
	return isResultSet(candidate) ? candidate : void 0;
}

function buildTransformedResponse(parser, tables, summary, hitCache, errorCode) {
	if (tables.length === 0) return;
	return {
		parser,
		summary,
		tables,
		hitCache,
		errorCode
	};
}

export function buildTablesFromResultSetSpecs(rawData, specs) {
	if (specs.length === 0) return [];
	return isResultSetResponse(rawData) && Array.isArray(rawData.ResultSets) ? specs.map((spec, index) => {
		const resultSet = findResultSetBySpec(rawData.ResultSets ?? [], spec, index);
		return {
			name: spec.name,
			rows: resultSetToRows(resultSet).map((row) => mapResultRow(row, spec.fieldMap)),
			headers: spec.headers,
			layout: spec.layout,
			maxRows: spec.maxRows,
			resultSetKey: resultSet?.ResultSetKey,
			index: spec.index ?? index
		};
	}) : transformArrayPayload(rawData, specs);
}

export function transformWithResultSetSpecs(parser, rawData, specs, summaryBuilder, request = {}) {
	const tables = buildTablesFromResultSetSpecs(rawData, specs);
	if (tables.length === 0) return;
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	return buildTransformedResponse(parser, tables, summaryBuilder?.(tables, request), hitCache, errorCode);
}
