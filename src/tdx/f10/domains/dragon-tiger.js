import { asOptionalString, isPlainObject, isResultSet, isResultSetResponse } from "../core/utils.js";
import {
	mapSelectedRowPreserveUnknown,
	normalizeCompactOrDashedDate,
	objectRowToDisplayRow,
	readRawCacheInfo,
	resultSetToRows,
	toDisplayValue
} from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

function normalizeDragonTigerQueryType(value) {
	return value?.trim().toLowerCase() ?? "";
}

function getDragonTigerResultSetSpec(queryType, resultSetKey, fallbackIndex) {
	if (queryType === "dates") return {
		name: "available_dates",
		fieldMap: { T001: "date" },
		headers: ["日期"],
		layout: "table"
	};
	const key = resultSetKey || `table${fallbackIndex}`;
	if (key === "table0") return {
		name: "summary",
		fieldMap: {
			T004: "信息类型编码",
			T013: "买入金额(元)",
			T014: "买入占总成交比",
			T015: "卖出金额(元)",
			T016: "卖出占总成交比",
			je: "净额(元)",
			cje: "总成交额"
		},
		headers: [
			"信息类型编码",
			"买入金额(元)",
			"买入占总成交比",
			"卖出金额(元)",
			"卖出占总成交比",
			"净额(元)",
			"总成交额"
		],
		layout: "table"
	};
	if (key === "table1") return {
		name: "details",
		fieldMap: {
			T004: "信息类型",
			cid: "信息类型编码",
			dzjy: "大宗交易",
			T006: "交易类型",
			T007: "排名",
			T008: "营业部(席位)名称",
			T009: "买入金额(元)",
			T010: "卖出金额(元)",
			mrbl: "买入占比",
			mcbl: "卖出占比",
			je: "净额"
		},
		headers: [
			"信息类型",
			"信息类型编码",
			"大宗交易",
			"交易类型",
			"排名",
			"营业部(席位)名称",
			"买入金额(元)",
			"卖出金额(元)",
			"买入占比",
			"卖出占比",
			"净额"
		],
		layout: "table"
	};
	if (key === "table2") return {
		name: "seat_profiles",
		fieldMap: {
			T008: "营业部(席位)名称",
			T006: "营业部标签代码",
			T003: "营业部标签名称"
		},
		headers: [
			"营业部(席位)名称",
			"营业部标签代码",
			"营业部标签名称"
		],
		layout: "table"
	};
	if (key === "table3") return {
		name: "extra",
		fieldMap: {
			T001: "日期",
			T002: "证券代码",
			T004: "信息类型编码",
			T008: "营业部(席位)名称",
			T006: "交易类型",
			T007: "排名",
			mmbq: "买卖标签"
		},
		headers: [
			"日期",
			"证券代码",
			"信息类型编码",
			"营业部(席位)名称",
			"交易类型",
			"排名",
			"买卖标签"
		],
		layout: "table"
	};
	return {
		name: key,
		layout: "table"
	};
}

function parseDragonTigerArrayPayload(rawData, queryType) {
	if (!Array.isArray(rawData) || rawData.length === 0) return [];
	const objectRows = rawData.filter((row) => isPlainObject(row));
	if (objectRows.length === rawData.length) return [{
		name: "data",
		rows: objectRows.map((row) => objectRowToDisplayRow(row)),
		layout: "table"
	}];
	const scalarRows = rawData.filter((row) => !Array.isArray(row) && !isPlainObject(row));
	if (scalarRows.length === rawData.length) {
		const key = queryType === "dates" ? "date" : "value";
		return [{
			name: "data",
			rows: scalarRows.map((value) => ({ [key]: toDisplayValue(value, key) })),
			layout: "table"
		}];
	}
	const arrayRows = rawData.filter((row) => Array.isArray(row));
	if (arrayRows.length >= 2) {
		const headerRow = arrayRows[0];
		if (headerRow.every((cell) => typeof cell === "string")) return [{
			name: "data",
			rows: arrayRows.slice(1).map((row) => {
				const mapped = {};
				headerRow.forEach((header, index) => {
					const value = row[index];
					if (value !== void 0 && value !== null && value !== "") mapped[header] = toDisplayValue(value, header);
				});
				return mapped;
			}),
			layout: "table"
		}];
	}
	return [];
}

function parseDragonTigerResult(rawData, params) {
	const queryType = normalizeDragonTigerQueryType(params.queryType);
	const code = params.code.trim();
	const fixedTag = params.fixedTag?.trim() || "jglhb";
	const date = normalizeCompactOrDashedDate(params.date);
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	const tables = [];
	if (isResultSetResponse(rawData) && Array.isArray(rawData.ResultSets)) rawData.ResultSets.forEach((resultSet, index) => {
		if (!isResultSet(resultSet)) return;
		const spec = getDragonTigerResultSetSpec(queryType, resultSet.ResultSetKey || "", index);
		tables.push({
			name: spec.name,
			rows: resultSetToRows(resultSet).map((row) => spec.fieldMap ? mapSelectedRowPreserveUnknown(row, spec.fieldMap) : objectRowToDisplayRow(row)),
			headers: spec.headers,
			layout: "table"
		});
	});
	if (tables.length === 0) tables.push(...parseDragonTigerArrayPayload(rawData, queryType));
	if (tables.length === 0) return null;
	const totalRows = tables.reduce((sum, table) => sum + table.rows.length, 0);
	return {
		queryType,
		code,
		fixedTag,
		date,
		summary: `${queryType === "dates" ? `${code} dragon-tiger available dates` : `${code} dragon-tiger detail rows${date ? ` (${date})` : ""}`} - ${totalRows} rows, ${tables.length} result sets`,
		tables,
		hitCache,
		errorCode
	};
}

export function createDragonTigerPresetTransform(preset, queryType) {
	return (rawData, request) => buildTransformedFromParsed(preset, parseDragonTigerResult(rawData, {
		queryType,
		code: asOptionalString(String(request.code ?? "")) ?? "",
		fixedTag: asOptionalString(String(request.fixedTag ?? "")) ?? "jglhb",
		date: asOptionalString(String(request.date ?? ""))
	}));
}
