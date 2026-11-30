import { asNonNegativeIntegerString, asOptionalString } from "../core/utils.js";
import {
	countDistinctValues,
	formatPercentValue,
	getFirstRowValue,
	nonEmptyParts,
	parseSequentialResultTables
} from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

function buildControllingShareholderSummary(tables, code) {
	const cutoffDate = String(getFirstRowValue(tables[0], "截止日期") ?? "").trim();
	const controllingHolder = String(getFirstRowValue(tables[0], "控股股东") ?? "").trim();
	const controllingRatio = formatPercentValue(getFirstRowValue(tables[0], "控股股东持股比例(%)"));
	const actualController = String(getFirstRowValue(tables[0], "实际控制人") ?? "").trim();
	const actualControlRatio = formatPercentValue(getFirstRowValue(tables[0], "实际控制人控股持股比例(%)"));
	const parts = nonEmptyParts([
		cutoffDate ? `截止 ${cutoffDate}` : void 0,
		controllingHolder ? `控股股东 ${controllingHolder}${controllingRatio ? ` (${controllingRatio})` : ""}` : void 0,
		actualController ? `实际控制人 ${actualController}${actualControlRatio ? ` (${actualControlRatio})` : ""}` : void 0
	]);
	return `${code} 控股股东与实际控制人${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildShareholderCountSummary(tables, code) {
	const cutoffDate = String(getFirstRowValue(tables[0], "截止日期") ?? "").trim();
	const holderCount = getFirstRowValue(tables[0], "股东人数(户)");
	const changePct = formatPercentValue(getFirstRowValue(tables[0], "股东人数较上期变化(%)"));
	const changeAbs = getFirstRowValue(tables[0], "股东户数较上期变化");
	const price = getFirstRowValue(tables[0], "股价(元)");
	const parts = nonEmptyParts([
		cutoffDate ? `截止 ${cutoffDate}` : void 0,
		holderCount !== void 0 ? `股东人数 ${String(holderCount)} 户` : void 0,
		changeAbs !== void 0 || changePct ? `较上期变化 ${String(changeAbs ?? "-")}${changePct ? ` (${changePct})` : ""}` : void 0,
		price !== void 0 ? `股价 ${String(price)} 元` : void 0
	]);
	return `${code} 股东人数与股价比较${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildShareholderCountRankSummary(tables, code) {
	const rows = tables[0]?.rows ?? [];
	const currentIndex = rows.findIndex((row) => String(row["证券代码"] ?? "").trim() === code);
	const currentChange = formatPercentValue((currentIndex >= 0 ? rows[currentIndex] : void 0)?.["较上期变化(%)"]);
	const parts = nonEmptyParts([
		rows.length > 0 ? `${rows.length} 条排名记录` : void 0,
		currentIndex >= 0 ? `当前股票排名 ${currentIndex + 1}` : void 0,
		currentChange ? `较上期变化 ${currentChange}` : void 0
	]);
	return `${code} 股东人数增减量排名${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildTopFloatShareholdersSummary(tables, code) {
	const latestDate = String(getFirstRowValue(tables[0], "变动日期") ?? getFirstRowValue(tables[1], "变动日期") ?? "").trim();
	const floatShares = getFirstRowValue(tables[0], "实际流通股份");
	const detailRows = tables[1]?.rows.length ?? 0;
	const detailPeriods = countDistinctValues(tables[1]?.rows ?? [], "变动日期");
	const parts = nonEmptyParts([
		latestDate ? `最新变动日 ${latestDate}` : void 0,
		floatShares !== void 0 ? `实际流通股份 ${String(floatShares)}` : void 0,
		detailRows > 0 ? `${detailPeriods || 1} 个日期 / ${detailRows} 条股东明细` : void 0
	]);
	return `${code} 十大流通股东${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildTopShareholdersSummary(tables, code) {
	const rows = tables[0]?.rows ?? [];
	const latestDate = String(getFirstRowValue(tables[0], "日期") ?? "").trim();
	const firstHolder = String(getFirstRowValue(tables[0], "股东名称") ?? "").trim();
	const distinctDates = countDistinctValues(rows, "日期");
	const parts = nonEmptyParts([
		latestDate ? `最新日期 ${latestDate}` : void 0,
		firstHolder ? `首位股东 ${firstHolder}` : void 0,
		rows.length > 0 ? `${distinctDates || 1} 个日期 / ${rows.length} 条记录` : void 0
	]);
	return `${code} 十大股东${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

const CONTROLLING_SHAREHOLDER_FIELDS = {
	T001: "截止日期",
	kggd: "控股股东",
	T004: "控股股东持股比例(%)",
	sjkzr: "实际控制人",
	T006: "实际控制人控股持股比例(%)",
	zzkzr: "最终控制人",
	T008: "最终控制人控股持股比例(%)",
	T009: "控股关系",
	N005: "第一大股东",
	ifdidgd: "是否展示第一大股东"
};

const SHAREHOLDER_COUNT_FIELDS = {
	T002: "截止日期",
	T003: "股东人数(户)",
	T004: "人均流通股(股)",
	T005: "股东人数较上期变化(%)",
	T006: "人均流通股数较上期变化(%)",
	T007: "股价(元)",
	T012: "股东户数较上期变化"
};

const SHAREHOLDER_COUNT_RANK_FIELDS = {
	zqdm: "证券代码",
	zqjc: "证券简称",
	sc: "证券市场",
	T003: "股东人数",
	T005: "较上期变化(%)"
};

const TOP_FLOAT_SHAREHOLDER_SUMMARY_FIELDS = {
	rq: "变动日期",
	T004: "实际流通境内上市普通股",
	T013: "实际流通境内上市外资股",
	T016: "实际流通境外上市外资股",
	T019: "实际流通股份"
};

const TOP_FLOAT_SHAREHOLDER_DETAIL_FIELDS = {
	rq: "变动日期",
	gd: "股东名称",
	isbgq: "是否报告期",
	gdid: "股东编号",
	cgs: "持股数",
	lb: "股东类别",
	pos: "职务",
	xz: "股份类别",
	T009: "股份性质编码",
	tdxid: "通达信编号",
	zrr: "自然人",
	gfxz: "股份性质",
	sid: "记录号"
};

const TOP_SHAREHOLDER_FIELDS = {
	gd: "股东名称",
	rq: "日期",
	isbgq: "是否报告期",
	gdid: "股东编号",
	cgs: "持股数量",
	lb: "股东类别",
	pos: "职务",
	stp: "变动原因",
	xz: "股份类别",
	bl: "持股比例(%)",
	T009: "股份性质编码",
	tdxid: "通达信编号",
	zrr: "自然人",
	sid: "记录号",
	yzxdrgxz: "一致行动人关联组"
};

export const CONTROLLING_SHAREHOLDER_SPEC = {
	toolName: "controlling_shareholder",
	fixedTag: "kggd",
	resultSets: [{
		name: "控股股东与实际控制人",
		fieldMap: CONTROLLING_SHAREHOLDER_FIELDS,
		layout: "record"
	}],
	buildSummary(tables, _request, code) {
		return buildControllingShareholderSummary(tables, code);
	}
};

export const SHAREHOLDER_COUNT_SPEC = {
	toolName: "shareholder_count",
	fixedTag: "gdrs",
	resultSets: [{
		name: "股东人数与股价比较",
		fieldMap: SHAREHOLDER_COUNT_FIELDS,
		headers: [
			"截止日期",
			"股东人数(户)",
			"人均流通股(股)",
			"股东人数较上期变化(%)",
			"人均流通股数较上期变化(%)",
			"股价(元)",
			"股东户数较上期变化"
		],
		layout: "table",
		maxRows: 20
	}],
	buildSummary(tables, _request, code) {
		return buildShareholderCountSummary(tables, code);
	}
};

export const SHAREHOLDER_COUNT_RANK_SPEC = {
	toolName: "shareholder_count_rank",
	fixedTag: "thygdrs",
	resultSets: [{
		name: "股东人数增减量排名",
		fieldMap: SHAREHOLDER_COUNT_RANK_FIELDS,
		headers: [
			"证券代码",
			"证券简称",
			"证券市场",
			"股东人数",
			"较上期变化(%)"
		],
		layout: "table",
		maxRows: 20
	}],
	buildSummary(tables, _request, code) {
		return buildShareholderCountRankSummary(tables, code);
	}
};

export const TOP_FLOAT_SHAREHOLDERS_SPEC = {
	toolName: "top_float_shareholders",
	fixedTag: "ltgd",
	resultSets: [{
		name: "十大流通股东流通股概览",
		fieldMap: TOP_FLOAT_SHAREHOLDER_SUMMARY_FIELDS,
		headers: [
			"变动日期",
			"实际流通境内上市普通股",
			"实际流通境内上市外资股",
			"实际流通境外上市外资股",
			"实际流通股份"
		],
		layout: "table",
		maxRows: 20
	}, {
		name: "十大流通股东明细",
		fieldMap: TOP_FLOAT_SHAREHOLDER_DETAIL_FIELDS,
		headers: [
			"变动日期",
			"股东名称",
			"是否报告期",
			"股东编号",
			"持股数",
			"股东类别",
			"职务",
			"股份类别",
			"股份性质编码",
			"通达信编号",
			"自然人",
			"股份性质",
			"记录号"
		],
		layout: "table",
		maxRows: 20
	}],
	buildSummary(tables, _request, code) {
		return buildTopFloatShareholdersSummary(tables, code);
	}
};

export const TOP_SHAREHOLDERS_SPEC = {
	toolName: "top_shareholders",
	fixedTag: "sdgdbgq",
	resultSets: [{
		name: "十大股东",
		fieldMap: TOP_SHAREHOLDER_FIELDS,
		headers: [
			"股东名称",
			"日期",
			"是否报告期",
			"股东编号",
			"持股数量",
			"股东类别",
			"职务",
			"变动原因",
			"股份类别",
			"持股比例(%)",
			"股份性质编码",
			"通达信编号",
			"自然人",
			"记录号",
			"一致行动人关联组"
		],
		layout: "table",
		maxRows: 20
	}],
	buildSummary(tables, _request, code) {
		return buildTopShareholdersSummary(tables, code);
	}
};

function parseShareholderResearchResult(rawData, toolSpec, request) {
	const parsed = parseSequentialResultTables(rawData, toolSpec.resultSets);
	if (!parsed) return null;
	return {
		toolName: toolSpec.toolName,
		code: request.code,
		fixedTag: toolSpec.fixedTag,
		request,
		summary: toolSpec.buildSummary(parsed.tables, request, request.code),
		tables: parsed.tables,
		hitCache: parsed.hitCache,
		errorCode: parsed.errorCode
	};
}

export function createShareholderResearchPresetTransform(preset, getSpec) {
	return (rawData, request) => {
		const code = asOptionalString(String(request.code ?? "")) ?? "";
		return buildTransformedFromParsed(preset, parseShareholderResearchResult(rawData, getSpec(), {
			code,
			clickIndex: asNonNegativeIntegerString(request.cursor, "1"),
			pageNo: asNonNegativeIntegerString(request.pageNo, "1"),
			pageSize: asNonNegativeIntegerString(request.pageSize, "20")
		}));
	};
}
