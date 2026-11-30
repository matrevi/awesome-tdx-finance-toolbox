import { asOptionalString, isResultSet, isResultSetResponse } from "../core/utils.js";
import { getFirstRowValue, mapResultRow, nonEmptyParts, readRawCacheInfo, resultSetToRows } from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

export function buildShareholderChangePresetSummary(tables, request) {
	const code = asOptionalString(String(request.code ?? "")) ?? "";
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestEndDate = String(getFirstRowValue(tables[0], "end_date") ?? "").trim();
	return nonEmptyParts([
		code ? `${code} shareholder change` : void 0,
		latestEndDate ? `latest ${latestEndDate}` : void 0,
		rowCount > 0 ? `${rowCount} rows` : void 0
	]).join(" | ");
}

export function buildBlockTradePresetSummary(tables, request) {
	const code = asOptionalString(String(request.code ?? "")) ?? "";
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestTradeDate = String(getFirstRowValue(tables[0], "trade_date") ?? "").trim();
	return nonEmptyParts([
		code ? `${code} block trade` : void 0,
		latestTradeDate ? `latest ${latestTradeDate}` : void 0,
		rowCount > 0 ? `${rowCount} rows` : void 0
	]).join(" | ");
}

export function buildTopShareholderDetailPresetSummary(tables, request) {
	const code = asOptionalString(String(request.code ?? "")) ?? "";
	const totalCount = String(getFirstRowValue(tables[2], "total_count") ?? "").trim();
	const reportDate = String(getFirstRowValue(tables[1], "report_date") ?? "").trim();
	const rowCount = tables[0]?.rows.length ?? 0;
	return nonEmptyParts([
		code ? `${code} top shareholder detail` : void 0,
		reportDate ? `report ${reportDate}` : void 0,
		totalCount ? `total ${totalCount}` : void 0,
		rowCount > 0 ? `page rows ${rowCount}` : void 0
	]).join(" | ");
}

function parseStockEventResultSets(rawData, specGetter) {
	const tables = [];
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	if (!isResultSetResponse(rawData) || !Array.isArray(rawData.ResultSets)) return {
		tables,
		hitCache,
		errorCode
	};
	rawData.ResultSets.forEach((resultSet, index) => {
		if (!isResultSet(resultSet)) return;
		const spec = specGetter(resultSet.ResultSetKey || "", index);
		tables.push({
			name: spec.name,
			rows: resultSetToRows(resultSet).map((row) => mapResultRow(row, spec.fieldMap)),
			headers: spec.headers,
			layout: spec.layout,
			maxRows: spec.maxRows,
			resultSetKey: resultSet.ResultSetKey,
			index
		});
	});
	return {
		tables,
		hitCache,
		errorCode
	};
}

export function getShareholderChangeResultSetSpec(resultSetKey, fallbackIndex) {
	const key = resultSetKey || `table${fallbackIndex}`;
	if (key === "table0") return {
		name: "change_details",
		fieldMap: {
			qs: "start_date",
			jz: "end_date"
		},
		layout: "table"
	};
	if (key === "table1") return {
		name: "share_capital_history",
		fieldMap: {
			ST002: "report_date",
			T019: "total_shares"
		},
		headers: ["报告期", "总股数"],
		layout: "table"
	};
	return {
		name: key,
		layout: "table"
	};
}

export function getBlockTradeResultSetSpec(resultSetKey, fallbackIndex) {
	const key = resultSetKey || `table${fallbackIndex}`;
	if (key === "table0") return {
		name: "block_trades",
		fieldMap: {
			T003: "trade_date",
			T004: "price",
			T005: "amount_10k_cny",
			T006: "volume_10k_shares",
			T007: "buyer_department",
			T008: "seller_department",
			yjl: "premium_discount_rate"
		},
		headers: [
			"交易日期",
			"价格",
			"金额(万元)",
			"成交量(万股)",
			"买方营业部",
			"卖方营业部",
			"溢折价率"
		],
		layout: "table"
	};
	return {
		name: key,
		layout: "table"
	};
}

export function getTopShareholderDetailResultSetSpec(resultSetKey, fallbackIndex) {
	const key = resultSetKey || `table${fallbackIndex}`;
	if (key === "table0") return {
		name: "top_shareholders",
		fieldMap: {
			T003: "holder_name",
			T011: "holder_type",
			T004: "holding_shares",
			T005: "share_change",
			T006: "holding_market_value",
			T008: "holding_ratio",
			N007: "ranking_info",
			N008: "short_name",
			T007: "related_code",
			N009: "related_setcode"
		},
		headers: [
			"股东名称",
			"股东类型",
			"持股数量",
			"股份变动",
			"持股市值",
			"持股比例",
			"排名信息",
			"简称",
			"关联代码",
			"关联集合代码"
		],
		layout: "table"
	};
	if (key === "table1") return {
		name: "page_info",
		fieldMap: {
			page: "page_no",
			rq: "report_date"
		},
		headers: ["页码", "报告期"],
		layout: "table"
	};
	if (key === "table2") return {
		name: "summary",
		fieldMap: { count: "total_count" },
		headers: ["总数"],
		layout: "table"
	};
	return {
		name: key,
		layout: "table"
	};
}

export function createStockEventPresetTransform(preset, specGetter, summaryBuilder) {
	return (rawData, request) => {
		const { tables, hitCache, errorCode } = parseStockEventResultSets(rawData, specGetter);
		return buildTransformedFromParsed(preset, {
			summary: summaryBuilder(tables, request),
			tables,
			hitCache,
			errorCode
		});
	};
}
