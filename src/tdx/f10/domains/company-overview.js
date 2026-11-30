import { asOptionalString, isResultSetResponse } from "../core/utils.js";
import { collectMappedRows, mapFirstResultRow, normalizeParsedRow } from "./shared.js";

const COMPANY_OVERVIEW_BASIC_FIELDS = {
	kfjlr: "扣非净利润(元)",
	jqjzcsyl: "加权净资产收益率(%)",
	jjrq: "解禁日期",
	gsdw: "公司地位"
};

const COMPANY_OVERVIEW_BUSINESS_FIELDS = {
	T017: "主营业务",
	hy1: "一级行业",
	hy2: "二级行业"
};

const COMPANY_OVERVIEW_RELATED_THEME_FIELDS = {
	rec_id: "记录号",
	T002: "关联主题",
	T001: "主题编号"
};

const COMPANY_OVERVIEW_TAG_FIELDS = {
	T060: "标签一",
	T061: "标签二",
	T062: "标签三",
	T063: "标签四",
	T064: "标签五",
	T065: "标签六"
};

const COMPANY_OVERVIEW_FINANCIAL_HIGHLIGHT_FIELDS = {
	mgsy: "每股收益(元)",
	mgjzc: "每股净资产(元)",
	yysr: "营业收入(元)",
	gmjlr: "归母净利润(元)",
	mll: "毛利率(%)",
	zcfzl: "资产负债率(%)",
	kfjlrtbzzl: "扣非净利润同比增长率(%)",
	yysrtbzzl: "营业收入同比增长率(%)",
	gmjlrtbzzl: "归母净利润同比增长率(%)",
	mgzbgj: "每股资本公积(元)",
	mgwfplr: "每股未分配利润(元)",
	mgjjxjl: "每股经营现金流(元)",
	bgq: "报告期"
};

const COMPANY_OVERVIEW_PLEDGE_FIELDS = {
	zyrq: "质押更新日期",
	zygf: "质押股份比例(%)",
	zzygf: "总质押股份量(股)"
};

const COMPANY_OVERVIEW_VALUATION_FIELDS = {
	sylttm: "滚动市盈率",
	syllyr: "静态市盈率",
	sjl: "市净率",
	zsz: "总市值(元)",
	zgb: "总股本(股)",
	ltag: "流通境内上市普通股(股)"
};

const COMPANY_OVERVIEW_EXTRA_INFO_FIELDS = { iscdr: "是否为中国存托凭证" };

const COMPANY_OVERVIEW_METADATA_FIELDS = {
	name: "证券名称",
	zzhy: "证监会行业",
	pjgdsyll: "最近一个月平均滚动市盈率",
	gxrq: "日期"
};

function buildCompanyOverviewSummary(input) {
	const name = String(input.metadata["证券名称"] ?? input.code.trim());
	const reportDate = String(input.financialHighlights["报告期"] ?? input.metadata["日期"] ?? "").trim();
	const industry = [input.businessOverview["一级行业"], input.businessOverview["二级行业"]].filter((value) => value !== void 0 && value !== null && String(value).trim() !== "").map((value) => String(value)).join(" / ");
	const summaryParts = [
		industry ? `行业 ${industry}` : "",
		input.relatedThemes.length > 0 ? `关联主题 ${input.relatedThemes.length} 条` : "",
		input.tags.length > 0 ? `标签 ${input.tags.length} 个` : ""
	].filter(Boolean);
	return `${name} (${input.code.trim()}) 公司概要${reportDate ? ` - ${reportDate}` : ""}${summaryParts.length > 0 ? ` - ${summaryParts.join("，")}` : ""}`;
}

function parseCompanyOverviewResult(rawData, params) {
	if (!isResultSetResponse(rawData) || !Array.isArray(rawData.ResultSets) || rawData.ResultSets.length === 0) return null;
	const resultSets = rawData.ResultSets;
	const basicOverview = mapFirstResultRow(resultSets, "table0", COMPANY_OVERVIEW_BASIC_FIELDS, 0);
	const businessOverview = mapFirstResultRow(resultSets, "table1", COMPANY_OVERVIEW_BUSINESS_FIELDS, 1);
	const relatedThemes = collectMappedRows(resultSets, "table2", COMPANY_OVERVIEW_RELATED_THEME_FIELDS, 2);
	const tagDetails = mapFirstResultRow(resultSets, "table3", COMPANY_OVERVIEW_TAG_FIELDS, 3);
	const tags = Object.values(tagDetails).map((value) => String(value).trim()).filter(Boolean);
	const financialHighlights = mapFirstResultRow(resultSets, "table4", COMPANY_OVERVIEW_FINANCIAL_HIGHLIGHT_FIELDS, 4);
	const pledgeOverview = mapFirstResultRow(resultSets, "table5", COMPANY_OVERVIEW_PLEDGE_FIELDS, 5);
	const valuationMetrics = mapFirstResultRow(resultSets, "table6", COMPANY_OVERVIEW_VALUATION_FIELDS, 6);
	const extraInfo = mapFirstResultRow(resultSets, "table7", COMPANY_OVERVIEW_EXTRA_INFO_FIELDS, 7);
	const metadata = mapFirstResultRow(resultSets, "table8", COMPANY_OVERVIEW_METADATA_FIELDS, 8);
	const summary = buildCompanyOverviewSummary({
		code: params.code,
		metadata,
		businessOverview,
		relatedThemes,
		tags,
		financialHighlights
	});
	return {
		code: params.code.trim(),
		fixedTag: params.fixedTag?.trim() || "gsgy",
		parser: "company_overview",
		summary,
		data: relatedThemes,
		basicOverview,
		businessOverview,
		relatedThemes,
		tagDetails,
		tags,
		financialHighlights,
		pledgeOverview,
		valuationMetrics,
		extraInfo,
		metadata,
		errorCode: typeof rawData.ErrorCode === "number" ? rawData.ErrorCode : void 0,
		hitCache: typeof rawData.hitCache === "boolean" ? rawData.hitCache : void 0,
		cacheTrace: typeof rawData.HitCache === "string" ? rawData.HitCache : void 0
	};
}

export function transformCompanyOverviewPreset(rawData, request) {
	const parsed = parseCompanyOverviewResult(rawData, {
		code: asOptionalString(String(request.code ?? "")) ?? "",
		fixedTag: asOptionalString(String(request.fixedTag ?? ""))
	});
	if (!parsed) return;
	const tables = [];
	const maybePushRecord = (name, record) => {
		if (record && Object.keys(record).length > 0) tables.push({
			name,
			rows: [normalizeParsedRow(record)],
			layout: "record"
		});
	};
	const maybePushTable = (name, rows) => {
		if (Array.isArray(rows) && rows.length > 0) tables.push({
			name,
			rows: rows.map((row) => normalizeParsedRow(row)),
			layout: "table"
		});
	};
	maybePushRecord("metadata", parsed.metadata);
	maybePushRecord("basic_overview", parsed.basicOverview);
	maybePushRecord("business_overview", parsed.businessOverview);
	maybePushTable("related_themes", parsed.relatedThemes);
	maybePushRecord("tag_details", parsed.tagDetails);
	if (Array.isArray(parsed.tags) && parsed.tags.length > 0) tables.push({
		name: "tags",
		rows: parsed.tags.map((tag) => ({ tag })),
		headers: ["标签"],
		layout: "table"
	});
	maybePushRecord("financial_highlights", parsed.financialHighlights);
	maybePushRecord("pledge_overview", parsed.pledgeOverview);
	maybePushRecord("valuation_metrics", parsed.valuationMetrics);
	maybePushRecord("extra_info", parsed.extraInfo);
	return {
		parser: "company_overview",
		summary: parsed.summary,
		tables,
		hitCache: parsed.hitCache ?? parsed.cacheTrace,
		errorCode: parsed.errorCode
	};
}
