import { asOptionalString } from "../core/utils.js";
import { parseSequentialResultTables } from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

function buildCompanyBasicInfoSummary(tables, code) {
	const basicRow = tables[0]?.rows[0] ?? {};
	const companyName = String(basicRow.companyName ?? code);
	const businessCount = tables[1]?.rows.length ?? 0;
	const esgCount = tables[2]?.rows.length ?? 0;
	const parts = [businessCount > 0 ? `${businessCount} business lines` : "", esgCount > 0 ? `${esgCount} ESG reports` : ""].filter(Boolean);
	return `${companyName} (${code}) basic info${parts.length > 0 ? ` - ${parts.join(", ")}` : ""}`;
}

function buildCompanyIssuanceTradingSummary(tables, code) {
	const row = tables[0]?.rows[0] ?? {};
	const listingDate = String(row.listingDate ?? "").trim();
	const parts = [
		String(row.shareClass ?? "").trim(),
		listingDate,
		String(row.listingBoard ?? "").trim()
	].filter(Boolean);
	return `${code} issuance and trading${parts.length > 0 ? ` - ${parts.join(" | ")}` : ""}`;
}

function buildCompanyExecutivesSummary(tables, code) {
	return `${code} executives - ${tables[0]?.rows.length ?? 0} people, ${tables[1]?.rows.length ?? 0} category summaries`;
}

function buildCompanyAffiliatesSummary(tables, code) {
	const affiliateCount = tables[0]?.rows.length ?? 0;
	const fxDate = String((tables[1]?.rows[0] ?? {}).asOfDate ?? "").trim();
	return `${code} affiliates - ${affiliateCount} companies${fxDate ? `, fx as of ${fxDate}` : ""}`;
}

const COMPANY_GSGK_BASIC_INFO_FIELDS = {
	imgsrc: "图标链接",
	T003: "公司名称",
	T038: "地区",
	T006: "英文名称",
	url: "网站",
	yjhy: "研究行业",
	shxydm: "统一社会信用代码",
	T040: "证监会行业",
	glss: "关联上市公司",
	glxx: "关联信息",
	kwjc: "扩展简称",
	T005: "曾用名",
	bkzs: "相关指数",
	T017: "主营业务",
	cpmc: "产品名称",
	T036: "控股股东",
	T008: "法定代表人",
	T030: "总经理",
	T023: "董事会秘书",
	dsz: "董事长",
	dszjj: "董事长资料链接",
	T010: "注册资本",
	dw: "资本单位",
	ygzs: "员工人数",
	T024: "联系电话",
	T026: "董秘邮箱",
	T028: "会计师事务所",
	T029: "律师事务所",
	T009: "注册地址",
	T012: "办公地址",
	T019: "公司简介",
	T018: "经营范围"
};

const COMPANY_GSGK_BASIC_INFO_BUSINESS_FIELDS = {
	T003: "业务分类",
	N002: "收入构成",
	N004: "收入占比",
	N008: "利润占比"
};

const COMPANY_GSGK_ESG_REPORT_FIELDS = {
	N035: "环境社会治理报告标题",
	Url: "报告链接"
};

const COMPANY_GSGK_ISSUANCE_TRADING_FIELDS = {
	T035: "股份类别",
	T031: "上市日期",
	T051: "发行方式",
	tpq: "表决权",
	ylzt: "盈利状态",
	zhbl: "换算比例",
	ssbk: "上市板块",
	ssbz: "上市标准",
	fxzd: "发行制度",
	mgmz: "每股面值",
	T046: "发行前每股净资产",
	T048: "发行定价方式",
	T042: "发行价",
	T047: "发行后每股净资产",
	T043: "发行市盈率",
	T044: "发行总股数",
	T056: "实际募资总额",
	T058: "中签率",
	T045: "公开发行股数",
	yjmjzj: "拟募资金额",
	T057: "实际净募资额",
	T050: "发行总费用",
	T059: "首日开盘价",
	T060: "首日收盘价",
	syl: "首日收盘涨幅",
	zgsms: "招股书链接",
	zcxs: "主承销商",
	bjr: "上市保荐机构",
	T049: "发行对象",
	T054: "配售承诺",
	zss: "做市商",
	zsszs: "做市商数量",
	ssylzf: "上市以来涨幅"
};

const COMPANY_GSGK_EXECUTIVE_FIELDS = {
	T002: "名称",
	T015: "标题",
	T005: "日期",
	T006: "性别",
	T008: "学历",
	nncj: "年龄",
	T010: "年度薪酬",
	T011: "期初股数",
	T012: "期末股数",
	T014: "人员编号",
	rec_id: "记录编号",
	T003: "持仓分类",
	T004: "持仓代码"
};

const COMPANY_GSGK_EXECUTIVE_SUMMARY_FIELDS = {
	T003: "持仓分类",
	zs: "数量"
};

const COMPANY_GSGK_AFFILIATE_FIELDS = {
	glgs: "关联方名称",
	ckgx: "关系",
	T009: "币种代码",
	sT009: "币种名称",
	cgbl: "持股比例",
	T007: "表决权比例",
	tzje: "投资金额",
	jly: "净利润",
	rec_id: "记录编号",
	T012: "主营业务",
	T011: "纳入合并范围",
	hbbb: "并表口径"
};

const COMPANY_GSGK_EXCHANGE_RATE_FIELDS = {
	mx: "截至日期",
	T001: "汇率时间",
	T002: "100美元兑人民币",
	T003: "100欧元兑人民币",
	T004: "100日元兑人民币",
	T005: "100港元兑人民币",
	T006: "100英镑兑人民币",
	T007: "100人民币兑马来西亚林吉特",
	T008: "100人民币兑俄罗斯卢布",
	T009: "100澳元兑人民币",
	T010: "100加元兑人民币",
	T011: "100新西兰元兑人民币",
	T012: "100新加坡元兑人民币",
	T013: "100瑞郎兑人民币",
	T014: "100人民币兑南非兰特",
	T015: "1人民币兑韩元",
	T016: "100人民币兑阿联酋迪拉姆",
	T017: "100人民币兑沙特里亚尔",
	T018: "1人民币兑匈牙利福林",
	T019: "100人民币兑波兰兹罗提",
	T020: "100人民币兑丹麦克朗",
	T021: "100人民币兑瑞典克朗",
	T022: "100人民币兑挪威克朗",
	T023: "100人民币兑土耳其里拉",
	T024: "100人民币兑墨西哥比索",
	T025: "100新台币兑人民币",
	T026: "100澳门元兑人民币"
};

export const COMPANY_BASIC_INFO_SPEC = {
	toolName: "company_basic_info",
	fixedTag: "0",
	resultSets: [
		{
			name: "basic_info",
			fieldMap: COMPANY_GSGK_BASIC_INFO_FIELDS,
			layout: "record"
		},
		{
			name: "business_breakdown",
			fieldMap: COMPANY_GSGK_BASIC_INFO_BUSINESS_FIELDS,
			headers: [
				"业务分类",
				"收入构成",
				"收入占比",
				"利润占比"
			],
			layout: "table",
			maxRows: 10
		},
		{
			name: "esg_reports",
			fieldMap: COMPANY_GSGK_ESG_REPORT_FIELDS,
			headers: ["环境社会治理报告标题", "报告链接"],
			layout: "table",
			maxRows: 10
		}
	],
	buildSummary: buildCompanyBasicInfoSummary
};

export const COMPANY_ISSUANCE_TRADING_SPEC = {
	toolName: "company_issuance_trading",
	fixedTag: "8",
	resultSets: [{
		name: "issuance_and_trading",
		fieldMap: COMPANY_GSGK_ISSUANCE_TRADING_FIELDS,
		headers: [
			"股份类别",
			"上市日期",
			"发行方式",
			"表决权",
			"盈利状态",
			"换算比例",
			"上市板块",
			"上市标准",
			"发行制度",
			"每股面值",
			"发行前每股净资产",
			"发行定价方式",
			"发行价",
			"发行后每股净资产",
			"发行市盈率",
			"发行总股数",
			"实际募资总额",
			"中签率",
			"公开发行股数",
			"拟募资金额",
			"实际净募资额",
			"发行总费用",
			"首日开盘价",
			"首日收盘价",
			"首日收盘涨幅",
			"招股书链接",
			"主承销商",
			"上市保荐机构",
			"发行对象",
			"配售承诺",
			"做市商",
			"做市商数量",
			"上市以来涨幅"
		],
		layout: "table",
		maxRows: 10
	}],
	buildSummary: buildCompanyIssuanceTradingSummary
};

export const COMPANY_EXECUTIVES_SPEC = {
	toolName: "company_executives",
	fixedTag: "20",
	resultSets: [{
		name: "executives",
		fieldMap: COMPANY_GSGK_EXECUTIVE_FIELDS,
		headers: [
			"名称",
			"标题",
			"日期",
			"性别",
			"学历",
			"年龄",
			"年度薪酬",
			"期初股数",
			"期末股数",
			"人员编号"
		],
		layout: "table",
		maxRows: 20
	}, {
		name: "position_summary",
		fieldMap: COMPANY_GSGK_EXECUTIVE_SUMMARY_FIELDS,
		headers: ["持仓分类", "数量"],
		layout: "table",
		maxRows: 10
	}],
	buildSummary: buildCompanyExecutivesSummary
};

export const COMPANY_AFFILIATES_SPEC = {
	toolName: "company_affiliates",
	fixedTag: "3",
	resultSets: [{
		name: "affiliates",
		fieldMap: COMPANY_GSGK_AFFILIATE_FIELDS,
		headers: [
			"关联方名称",
			"关系",
			"币种代码",
			"币种名称",
			"持股比例",
			"表决权比例",
			"投资金额",
			"净利润",
			"主营业务",
			"并表口径"
		],
		layout: "table",
		maxRows: 20
	}, {
		name: "exchange_rates",
		fieldMap: COMPANY_GSGK_EXCHANGE_RATE_FIELDS,
		layout: "record"
	}],
	buildSummary: buildCompanyAffiliatesSummary
};

function parseCompanyGsgkResult(rawData, toolSpec, params) {
	const parsed = parseSequentialResultTables(rawData, toolSpec.resultSets);
	if (!parsed) return null;
	return {
		toolName: toolSpec.toolName,
		code: params.code.trim(),
		fixedTag: toolSpec.fixedTag,
		summary: toolSpec.buildSummary(parsed.tables, params.code.trim()),
		tables: parsed.tables,
		hitCache: parsed.hitCache,
		errorCode: parsed.errorCode
	};
}

export function createCompanyGsgkPresetTransform(preset, getSpec) {
	return (rawData, request) => {
		const code = asOptionalString(String(request.code ?? "")) ?? "";
		return buildTransformedFromParsed(preset, parseCompanyGsgkResult(rawData, getSpec(), { code }));
	};
}
