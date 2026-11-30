import { formatCompactDate, getFirstRowValue, nonEmptyParts } from "./shared.js";

export const DIVIDEND_FINANCING_OVERVIEW_RESULT_SET_SPECS = [
	{
		name: "dividend_stats",
		index: 0,
		fieldMap: {
			total: "dividend_count",
			sum: "dividend_amount"
		},
		headers: ["分红次数", "派息金额"],
		layout: "record"
	},
	{
		name: "ipo_stats",
		index: 1,
		fieldMap: {
			total: "ipo_count",
			sum: "ipo_funding"
		},
		headers: ["首发次数", "募资金额"],
		layout: "record"
	},
	{
		name: "seo_stats",
		index: 2,
		fieldMap: {
			total: "seo_count",
			sum: "seo_funding",
			zfcnt: "seo_plan_count"
		},
		headers: [
			"增发次数",
			"募资金额",
			"增发预案次数"
		],
		layout: "record"
	},
	{
		name: "rights_issue_stats",
		index: 3,
		fieldMap: {
			total: "rights_issue_count",
			sum: "rights_issue_funding",
			pgcnt: "rights_issue_plan_count"
		},
		headers: [
			"配股次数",
			"募资金额",
			"配股预案次数"
		],
		layout: "record"
	},
	{
		name: "listing_info",
		index: 4,
		fieldMap: { ssy: "listing_year" },
		headers: ["上市年份"],
		layout: "record"
	},
	{
		name: "convertible_bond_stats",
		index: 5,
		fieldMap: {
			total: "convertible_bond_count",
			sum: "convertible_bond_funding"
		},
		headers: ["转债次数", "募资金额"],
		layout: "record"
	},
	{
		name: "dividend_ratio_stats",
		index: 6,
		fieldMap: {
			gxl: "latest_dividend_yield",
			glzfl: "latest_payout_ratio",
			ljxjfh: "total_cash_dividend",
			njgmjlrfrom: "avg_net_profit",
			xjfhnl: "cash_dividend_to_profit"
		},
		headers: [
			"最新股息率",
			"最新年度股利支付率",
			"累计现金分红（派现+回购注销）",
			"年均归母净利润",
			"累计现金分红（派现+回购注销）/年均归母净利润"
		],
		layout: "record"
	},
	{
		name: "equity_incentive_stats",
		index: 7,
		fieldMap: {
			total: "equity_incentive_count",
			sum: "equity_incentive_funding"
		},
		headers: ["已实施股权激励和授予", "募资额"],
		layout: "record"
	}
];

export const DIVIDEND_CHART_RESULT_SET_SPECS = [{
	name: "dividend_chart",
	index: 0,
	fieldMap: {
		rq: "dividend_year",
		N002: "report_period",
		N012: "dividend_amount"
	},
	headers: [
		"分红年度",
		"报告期",
		"分红金额"
	],
	layout: "table",
	maxRows: 50
}];

export const DIVIDEND_TABLE_RESULT_SET_SPECS = [{
	name: "dividend_table",
	index: 0,
	fieldMap: {
		rq: "dividend_year",
		T003: "board_announcement_date",
		T004: "plan_description",
		T006: "basic_eps",
		T026: "roe",
		T021: "record_date",
		T023: "ex_right_date",
		T036: "plan_status",
		aT036: "plan_status_code",
		glzfl: "payout_ratio",
		jdcode: "distribution_target"
	},
	headers: [
		"分红年度",
		"董事会预案公告日期",
		"实施方案分红说明",
		"基本每股收益",
		"净资产收益率",
		"股权登记日",
		"除权日",
		"方案进度",
		"方案进度编码",
		"股利支付率",
		"派发对象"
	],
	layout: "table",
	maxRows: 50
}, {
	name: "page_info",
	index: 1,
	fieldMap: { zs: "total" },
	headers: ["总数"],
	layout: "record"
}];

export const DIVIDEND_VIEWER_FILTER_RESULT_SET_SPECS = [{
	name: "summary",
	index: 0,
	fieldMap: { zs: "total" },
	headers: ["总数"],
	layout: "record"
}, {
	name: "stocks",
	index: 1,
	fieldMap: {
		id: "input_code",
		N001: "stock_code",
		N002: "stock_name"
	},
	headers: [
		"判断入参代码",
		"证券代码",
		"证券简称"
	],
	layout: "table",
	maxRows: 50
}];

export const DIVIDEND_VIEWER_COMPARE_RESULT_SET_SPECS = [{
	name: "comparison",
	index: 0,
	fieldMap: {
		N001: "year",
		N002: "stock_code",
		N003: "stock_name",
		N004: "total_dividend",
		N005: "ipo_funding",
		N006: "seo_funding",
		N007: "rights_issue_funding",
		N008: "total_funding",
		N009: "net_dividend",
		N010: "cash_to_funding_ratio",
		N011: "listing_date"
	},
	headers: [
		"年份",
		"证券代码",
		"证券简称",
		"累计分红总额(元)",
		"首发融资金额(元)",
		"增发融资累计金额(元)",
		"配股融资累计金额(元)",
		"累计融资(元)",
		"累计净分红(元)",
		"派现融资比%",
		"上市日期"
	],
	layout: "table",
	maxRows: 200
}];

export const RIGHTS_ISSUE_PLAN_RESULT_SET_SPECS = [{
	name: "rights_issue_execution",
	index: 0,
	fieldMap: {
		rq: "announcement_date",
		T005: "rights_ratio",
		T006: "rights_price",
		T011: "record_date",
		T012: "ex_right_base_date",
		T015: "actual_shares_10k",
		T017: "actual_funding_10k"
	},
	headers: [
		"公告日期",
		"配股比例(每10股配N股)",
		"配股价格(元)",
		"股权登记日",
		"除权基准日",
		"实际配股数量(万股)",
		"实际募资总额(万元)"
	],
	layout: "table",
	maxRows: 50
}, {
	name: "rights_issue_plan",
	index: 1,
	fieldMap: {
		rq: "announcement_date",
		T023: "plan_status",
		T006: "planned_ratio",
		T011: "planned_price_upper",
		T012: "planned_price_lower",
		T014: "planned_shares_10k",
		T015: "planned_funding_10k"
	},
	headers: [
		"公告日期",
		"方案进度",
		"配股比例(董)(每10股配N股)",
		"预计配股价格上限(元)",
		"预计配股价格下限(元)",
		"预计配股数量(万股)",
		"预计募集资金(万元)"
	],
	layout: "table",
	maxRows: 50
}];

export const PLACEMENT_DETAIL_RESULT_SET_SPECS = [{
	name: "placement_details",
	index: 0,
	fieldMap: {
		T004: "allocated_org_or_code",
		T005: "allocated_org",
		T009: "lock_period_months",
		T007: "allocated_shares",
		T008: "valid_subscription_shares",
		T006: "institution_type",
		T012: "allocated_amount",
		jjrq: "deadline",
		hpjg: "issue_price",
		T002: "shareholder_id",
		T003: "tdx_shareholder_id",
		id: "shareholder_category"
	},
	headers: [
		"公布获配机构/代码",
		"获配机构",
		"锁定期(月)",
		"获配数量(股)",
		"有效申购数量(股)",
		"机构类型",
		"获配金额",
		"截止日期",
		"发行价",
		"股东id",
		"通达信股东id",
		"股东类别"
	],
	layout: "table",
	maxRows: 100
}, {
	name: "announcements",
	index: 1,
	fieldMap: { mx: "announcement_date" },
	headers: ["公告日期"],
	layout: "record"
}];

export const HOLDER_CHANGE_DETAIL_RESULT_SET_SPECS = [{
	name: "holder_change_details",
	index: 0,
	fieldMap: {
		T001: "institution_id",
		zqdm: "stock_code",
		sc: "market",
		rq: "report_date",
		T006: "holding_shares",
		T007: "free_float_ratio",
		T012: "share_type",
		T009: "category",
		cnt: "count",
		T008: "share_change",
		zqjc: "stock_name",
		stype: "type"
	},
	headers: [
		"机构id",
		"证券代码",
		"证券市场",
		"报告日期",
		"持股数量",
		"占流通股股本比例",
		"股份性质",
		"种类",
		"个数",
		"增减股数",
		"证券简称",
		"类别"
	],
	layout: "table",
	maxRows: 100
}];

export const HOLDER_CHANGE_TYPE_RESULT_SET_SPECS = [{
	name: "holder_change_types",
	index: 0,
	fieldMap: {
		T001: "institution_id",
		stype: "type"
	},
	headers: ["机构id", "类别"],
	layout: "table",
	maxRows: 100
}];

export const REFINANCING_PLAN_RESULT_SET_SPECS = [{
	name: "refinancing_execution",
	index: 0,
	fieldMap: {
		T003: "announcement_date",
		T005: "total_issue_10k",
		T006: "public_issue_10k",
		T011: "par_value",
		T012: "issue_price",
		T017: "pricing_method",
		T025: "planned_funding_10k",
		T026: "actual_funding_10k",
		T111: "underwriting_method",
		T110: "issue_method",
		T037: "record_date",
		T038: "ex_right_date",
		T039: "pre_issue_total_shares_10k",
		T040: "post_issue_total_shares_10k",
		T080: "listing_date"
	},
	headers: [
		"公告日期",
		"总发行数量(万股)",
		"公开发行数量(万股)",
		"每股面值(元)",
		"发行价格(人民币)(元)",
		"发行定价方式",
		"预计募资金额(万元)",
		"实际募资总额(万元)",
		"承销方式",
		"发行方式",
		"股权登记日",
		"除权日",
		"发行前总股本(万股)",
		"发行后总股本(万股)",
		"增发股上市日"
	],
	layout: "table",
	maxRows: 50
}, {
	name: "refinancing_plan",
	index: 1,
	fieldMap: {
		T005: "issue_scale_10k",
		T008: "planned_funding_10k",
		T002: "announcement_date",
		T007: "pricing_method",
		T016: "plan_status",
		T006: "issue_target",
		T009: "planned_investment"
	},
	headers: [
		"发行规模(万股)",
		"预计募资金额(万元)",
		"公告日期",
		"发行定价方式",
		"方案进度",
		"发行对象",
		"预计募资投向"
	],
	layout: "table",
	maxRows: 50
}];

export const DIVIDEND_HISTORY_PAYOUT_RESULT_SET_SPECS = [{
	name: "payout_history",
	index: 0,
	fieldMap: {
		N001: "dividend_year",
		N002: "dividend_amount",
		N003: "net_profit",
		N004: "payout_ratio"
	},
	headers: [
		"分红年度",
		"分红金额",
		"归母净利润",
		"股利支付率"
	],
	layout: "table",
	maxRows: 100
}];

export const DIVIDEND_HISTORY_YIELD_RESULT_SET_SPECS = [{
	name: "yield_history",
	index: 0,
	fieldMap: {
		N001: "date",
		N002: "dividend_yield",
		N003: "yeb_seven_day_yield",
		N004: "ex_dividend_date"
	},
	headers: [
		"日期",
		"股息率",
		"余额宝七日年化收益",
		"除权除息日"
	],
	layout: "table",
	maxRows: 200
}];

export const DIVIDEND_RANK_PAYOUT_RESULT_SET_SPECS = [{
	name: "industry_rank",
	index: 0,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "payout_ratio"
	},
	headers: [
		"排名",
		"股票简称",
		"股利支付率%"
	],
	layout: "table",
	maxRows: 20
}, {
	name: "market_rank",
	index: 1,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "payout_ratio"
	},
	headers: [
		"排名",
		"股票简称",
		"股利支付率%"
	],
	layout: "table",
	maxRows: 20
}];

export const DIVIDEND_RANK_YIELD_RESULT_SET_SPECS = [{
	name: "industry_rank",
	index: 0,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "dividend_yield"
	},
	headers: [
		"排名",
		"股票简称",
		"股息率%"
	],
	layout: "table",
	maxRows: 20
}, {
	name: "market_rank",
	index: 1,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "dividend_yield"
	},
	headers: [
		"排名",
		"股票简称",
		"股息率%"
	],
	layout: "table",
	maxRows: 20
}];

export const DIVIDEND_RANK_CASHFIN_RATIO_RESULT_SET_SPECS = [{
	name: "industry_rank",
	index: 0,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "cash_to_funding_ratio"
	},
	headers: [
		"排名",
		"股票简称",
		"派现融资比%"
	],
	layout: "table",
	maxRows: 20
}, {
	name: "market_rank",
	index: 1,
	fieldMap: {
		N001: "rank",
		N002: "stock_name",
		N003: "cash_to_funding_ratio"
	},
	headers: [
		"排名",
		"股票简称",
		"派现融资比%"
	],
	layout: "table",
	maxRows: 20
}];

function buildRowCountSummary(tables, label) {
	const rowCount = tables[0]?.rows.length ?? 0;
	return rowCount > 0 ? `${label} ${rowCount} 条` : void 0;
}

function buildLatestDateSummary(tables, field, label) {
	const latestDate = String(getFirstRowValue(tables[0], field) ?? "").trim();
	if (!latestDate) return;
	return `${label} ${String(formatCompactDate(latestDate))}`;
}

export function buildDividendFinancingOverviewSummary(tables) {
	const listingYear = String(getFirstRowValue(tables[4], "listingYear") ?? "").trim();
	return listingYear ? `上市年份 ${listingYear}` : void 0;
}

export function buildDividendChartSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "dividendYear", "最新年度"), buildRowCountSummary(tables, "分红记录")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendTableSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "dividendYear", "最新年度"), buildRowCountSummary(tables, "分红方案")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendViewerFilterSummary(tables) {
	const total = String(getFirstRowValue(tables[0], "total") ?? "").trim();
	const rowCount = tables[1]?.rows.length ?? 0;
	const parts = nonEmptyParts([total ? `总数 ${total}` : void 0, rowCount > 0 ? `证券 ${rowCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendViewerCompareSummary(tables) {
	return buildRowCountSummary(tables, "对比记录");
}

export function buildRightsIssuePlanSummary(tables) {
	const executionCount = tables[0]?.rows.length ?? 0;
	const planCount = tables[1]?.rows.length ?? 0;
	const parts = nonEmptyParts([executionCount > 0 ? `已实施 ${executionCount} 条` : void 0, planCount > 0 ? `预案 ${planCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildPlacementDetailSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "announcementDate", "公告"), buildRowCountSummary(tables, "获配明细")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildHolderChangeDetailSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "reportDate", "最新报告"), buildRowCountSummary(tables, "持股变动")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildHolderChangeTypeSummary(tables) {
	return buildRowCountSummary(tables, "类别记录");
}

export function buildRefinancingPlanSummary(tables) {
	const executionCount = tables[0]?.rows.length ?? 0;
	const planCount = tables[1]?.rows.length ?? 0;
	const parts = nonEmptyParts([executionCount > 0 ? `已实施 ${executionCount} 条` : void 0, planCount > 0 ? `预案 ${planCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendHistoryPayoutSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "dividendYear", "最新年度"), buildRowCountSummary(tables, "历史记录")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendHistoryYieldSummary(tables) {
	const parts = nonEmptyParts([buildLatestDateSummary(tables, "date", "最新日期"), buildRowCountSummary(tables, "历史记录")]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildDividendRankPayoutSummary(tables) {
	return buildRowCountSummary(tables, "排名记录");
}

export function buildDividendRankYieldSummary(tables) {
	return buildRowCountSummary(tables, "排名记录");
}

export function buildDividendRankCashfinRatioSummary(tables) {
	return buildRowCountSummary(tables, "排名记录");
}
