import { asOptionalString, isResultSet, isResultSetResponse } from "../core/utils.js";
import {
	mapResultRow,
	mapSelectedRowPreserveUnknown,
	readRawCacheInfo,
	resultSetToRows,
	transformArrayPayload
} from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

const COMMON_TRADING_INFO_ENTRY = "TdxSharePCCW.tdxf10_gg_jyds";

export const BLOCK_TRADE_INTENTION_SPEC = {
	toolName: "block_trade_intention",
	entry: "TdxSharePCCW.tdxf10_gg_iyds",
	defaultFixedTag: "yxsbxx",
	defaultTableName: "intentions",
	summaryName: "block trade intention",
	firstTableFieldMap: {
		N001: "申报日期",
		N002: "买卖方向",
		N003: "价格",
		N004: "数量",
		N005: "金额",
		N006: "溢价率"
	},
	firstTableHeaders: [
		"申报日期",
		"买卖方向",
		"价格",
		"数量",
		"金额",
		"溢价率"
	]
};

export const MARGIN_TRADING_SPEC = {
	toolName: "margin_trading",
	entry: COMMON_TRADING_INFO_ENTRY,
	defaultFixedTag: "rzrq",
	defaultTableName: "margin_trading",
	summaryName: "margin trading",
	firstTableFieldMap: {
		T001: "交易日期",
		T003: "融资余额(元)",
		T004: "融资买入额(元)",
		T005: "融资偿还额(元)",
		T006: "融券余量(股)",
		T007: "融券卖出量(股)",
		T008: "融券偿还量(股)",
		bt009: "成交量",
		bt010: "成交额",
		ClosePrice: "收盘价",
		bdrq: "变动日期",
		T033: "A股股本",
		bshow: "是否显示"
	},
	firstTableHeaders: [
		"交易日期",
		"融资余额(元)",
		"融资买入额(元)",
		"融资偿还额(元)",
		"融券余量(股)",
		"融券卖出量(股)",
		"融券偿还量(股)",
		"成交量",
		"成交额",
		"收盘价",
		"变动日期",
		"A股股本",
		"是否显示"
	]
};

export const REFINANCING_SPEC = {
	toolName: "refinancing",
	entry: COMMON_TRADING_INFO_ENTRY,
	defaultFixedTag: "zrq",
	defaultTableName: "refinancing",
	summaryName: "refinancing",
	firstTableFieldMap: {
		N001: "日期",
		N002: "当日收盘价(元)",
		N003: "当日涨跌幅%",
		N004: "期初余量(万股)",
		N005: "转融券融出数量(万股)",
		N006: "期末余量(万股)",
		N007: "融出市值(元)",
		N008: "期末余额(万元)"
	},
	firstTableHeaders: [
		"日期",
		"当日收盘价(元)",
		"当日涨跌幅%",
		"期初余量(万股)",
		"转融券融出数量(万股)",
		"期末余量(万股)",
		"融出市值(元)",
		"期末余额(万元)"
	]
};

export const CAPITAL_FLOW_SPEC = {
	toolName: "capital_flow",
	entry: COMMON_TRADING_INFO_ENTRY,
	defaultFixedTag: "zjlx",
	defaultTableName: "capital_flow",
	summaryName: "capital flow",
	firstTableFieldMap: {
		rq: "日期",
		N001: "主力净额金额(元)",
		N002: "主力净额占比(%)",
		N003: "超大单净买入金额(元)",
		N004: "超大单净买入占比(%)",
		N005: "大单净买入金额(元)",
		N006: "大单净买入占比(%)",
		N007: "主买净额金额(元)",
		N008: "主买净额占比(%)"
	},
	firstTableHeaders: [
		"日期",
		"主力净额金额(元)",
		"主力净额占比(%)",
		"超大单净买入金额(元)",
		"超大单净买入占比(%)",
		"大单净买入金额(元)",
		"大单净买入占比(%)",
		"主买净额金额(元)",
		"主买净额占比(%)"
	]
};

const LIMIT_UP_ANALYSIS_FIELDS = {
	currq: "是否当前日期",
	lx: "类型",
	sT002: "日期",
	T011: "首次涨停时间",
	fdje: "封单金额(元)",
	zt: "涨停主题",
	yy: "原因揭秘"
};

const LIMIT_DOWN_ANALYSIS_FIELDS = {
	currq: "是否当前日期",
	lx: "类型",
	sT002: "日期",
	T011: "首次跌停时间",
	fdje: "封单金额(元)",
	zt: "涨停主题",
	yy: "原因揭秘"
};

export const LIMIT_UP_ANALYSIS_SPEC = {
	toolName: "limit_up_analysis",
	entry: COMMON_TRADING_INFO_ENTRY,
	defaultFixedTag: "ztfx",
	defaultTableName: "limit_up_analysis",
	summaryName: "limit-up analysis",
	firstTableFieldMap: LIMIT_UP_ANALYSIS_FIELDS,
	firstTableHeaders: [
		"是否当前日期",
		"类型",
		"日期",
		"首次涨停时间",
		"封单金额(元)",
		"涨停主题",
		"原因揭秘"
	]
};

export const LIMIT_DOWN_ANALYSIS_SPEC = {
	toolName: "limit_down_analysis",
	entry: COMMON_TRADING_INFO_ENTRY,
	defaultFixedTag: "dtfx",
	defaultTableName: "limit_down_analysis",
	summaryName: "limit-down analysis",
	firstTableFieldMap: LIMIT_DOWN_ANALYSIS_FIELDS,
	firstTableHeaders: [
		"是否当前日期",
		"类型",
		"日期",
		"首次跌停时间",
		"封单金额(元)",
		"涨停主题",
		"原因揭秘"
	]
};

function buildTradingInfoSummary(code, summaryName, tables) {
	return `${code} ${summaryName} - ${tables.reduce((sum, table) => sum + table.rows.length, 0)} rows, ${tables.length} result sets`;
}

function getTradingInfoResultSetSpec(toolSpec, resultSetKey, fallbackIndex) {
	const key = resultSetKey || `table${fallbackIndex}`;
	if (fallbackIndex === 0 || key === "table0") return {
		name: toolSpec.defaultTableName,
		fieldMap: toolSpec.firstTableFieldMap,
		headers: toolSpec.firstTableHeaders,
		layout: "table"
	};
	return {
		name: key,
		layout: "table"
	};
}

function parseTradingInfoResult(rawData, toolSpec, params) {
	const tables = [];
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	if (isResultSetResponse(rawData) && Array.isArray(rawData.ResultSets)) rawData.ResultSets.forEach((resultSet, index) => {
		if (!isResultSet(resultSet)) return;
		const spec = getTradingInfoResultSetSpec(toolSpec, resultSet.ResultSetKey || "", index);
		tables.push({
			name: spec.name,
			rows: resultSetToRows(resultSet).map((row) => spec.fieldMap ? mapSelectedRowPreserveUnknown(row, spec.fieldMap) : mapResultRow(row)),
			headers: spec.headers,
			layout: spec.layout,
			maxRows: spec.maxRows
		});
	});
	if (tables.length === 0) tables.push(...transformArrayPayload(rawData, [{
		name: toolSpec.defaultTableName,
		fieldMap: toolSpec.firstTableFieldMap,
		headers: toolSpec.firstTableHeaders,
		layout: "table"
	}]));
	if (tables.length === 0) return null;
	return {
		toolName: toolSpec.toolName,
		code: params.code,
		fixedTag: params.fixedTag,
		extraParam: params.extraParam,
		summary: buildTradingInfoSummary(params.code, toolSpec.summaryName, tables),
		tables,
		hitCache,
		errorCode
	};
}

export function createTradingInfoPresetTransform(preset, getSpec) {
	return (rawData, request) => {
		const code = asOptionalString(String(request.code ?? "")) ?? "";
		const spec = getSpec();
		return buildTransformedFromParsed(preset, parseTradingInfoResult(rawData, spec, {
			code,
			fixedTag: asOptionalString(String(request.fixedTag ?? "")) ?? spec.defaultFixedTag,
			extraParam: asOptionalString(String(request.extra ?? "")) ?? ""
		}));
	};
}
