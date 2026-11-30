import { asNonNegativeIntegerString, asOptionalString } from "../core/utils.js";
import {
	BOARD_CPBD_BASIC_INFO_RESULT_SET_SPECS,
	BOARD_CPBD_DETAIL_RESULT_SET_SPECS,
	BOARD_CPBD_MARKET_STATS_RESULT_SET_SPECS,
	BOARD_CPBD_STAGE_RETURN_RESULT_SET_SPECS,
	buildBoardCpbdBasicInfoSummary,
	buildBoardCpbdDetailSummary,
	buildBoardCpbdMarketStatsSummary,
	buildBoardCpbdStageReturnSummary
} from "../domains/board.js";
import { transformCompanyOverviewPreset } from "../domains/company-overview.js";
import {
	COMPANY_AFFILIATES_SPEC,
	COMPANY_BASIC_INFO_SPEC,
	COMPANY_EXECUTIVES_SPEC,
	COMPANY_ISSUANCE_TRADING_SPEC,
	createCompanyGsgkPresetTransform
} from "../domains/company.js";
import {
	DIVIDEND_CHART_RESULT_SET_SPECS,
	DIVIDEND_FINANCING_OVERVIEW_RESULT_SET_SPECS,
	DIVIDEND_HISTORY_PAYOUT_RESULT_SET_SPECS,
	DIVIDEND_HISTORY_YIELD_RESULT_SET_SPECS,
	DIVIDEND_RANK_CASHFIN_RATIO_RESULT_SET_SPECS,
	DIVIDEND_RANK_PAYOUT_RESULT_SET_SPECS,
	DIVIDEND_RANK_YIELD_RESULT_SET_SPECS,
	DIVIDEND_TABLE_RESULT_SET_SPECS,
	DIVIDEND_VIEWER_COMPARE_RESULT_SET_SPECS,
	DIVIDEND_VIEWER_FILTER_RESULT_SET_SPECS,
	HOLDER_CHANGE_DETAIL_RESULT_SET_SPECS,
	HOLDER_CHANGE_TYPE_RESULT_SET_SPECS,
	PLACEMENT_DETAIL_RESULT_SET_SPECS,
	REFINANCING_PLAN_RESULT_SET_SPECS,
	RIGHTS_ISSUE_PLAN_RESULT_SET_SPECS,
	buildDividendChartSummary,
	buildDividendFinancingOverviewSummary,
	buildDividendHistoryPayoutSummary,
	buildDividendHistoryYieldSummary,
	buildDividendRankCashfinRatioSummary,
	buildDividendRankPayoutSummary,
	buildDividendRankYieldSummary,
	buildDividendTableSummary,
	buildDividendViewerCompareSummary,
	buildDividendViewerFilterSummary,
	buildHolderChangeDetailSummary,
	buildHolderChangeTypeSummary,
	buildPlacementDetailSummary,
	buildRefinancingPlanSummary,
	buildRightsIssuePlanSummary
} from "../domains/dividend-financing.js";
import { createDragonTigerPresetTransform } from "../domains/dragon-tiger.js";
import {
	EARNINGS_WARNING_RESULT_SET_SPECS,
	buildEarningsWarningSummary,
	createFinancialsPresetTransform
} from "../domains/financials.js";
import {
	HOT_TOPIC_BOARD_FAMILY_RESULT_SET_SPECS,
	HOT_TOPIC_EVENT_DRIVEN_RESULT_SET_SPECS,
	HOT_TOPIC_INFO_OVERVIEW_RESULT_SET_SPECS,
	HOT_TOPIC_THEME_LIBRARY_RESULT_SET_SPECS,
	buildHotTopicBoardFamilySummary,
	buildHotTopicEventDrivenSummary,
	buildHotTopicInfoOverviewSummary,
	buildHotTopicThemeLibrarySummary
} from "../domains/hot-topic.js";
import {
	INDUSTRY_IMPORTANT_EVENTS_RESULT_SET_SPECS,
	INDUSTRY_VALUATION_QUERY_TYPE_01_RESULT_SET_SPECS,
	INDUSTRY_VALUATION_QUERY_TYPE_02_RESULT_SET_SPECS,
	buildIndustryImportantEventsSummary,
	buildIndustryValuationQueryType01Summary,
	buildIndustryValuationQueryType02Summary,
	transformIndustryChainPreset
} from "../domains/industry.js";
import {
	INSTITUTIONAL_HOLDING_DATES_SPEC,
	INSTITUTIONAL_HOLDING_DETAIL_SPEC,
	INSTITUTIONAL_HOLDING_OVERVIEW_SPEC,
	INSTITUTIONAL_HOLDING_PRICE_COMPARE_SPEC,
	INSTITUTIONAL_HOLDING_SUMMARY_SPEC,
	NORTHBOUND_FUNDS_SPEC,
	createMainPositionPresetTransform
} from "../domains/main-position.js";
import { REPORT_RATING_RESULT_SET_SPECS, buildReportRatingSummary } from "../domains/report-rating.js";
import {
	RESTRICTED_SHARE_UNLOCKS_SPEC,
	SHARE_CAPITAL_CHANGES_SPEC,
	SHARE_CAPITAL_STRUCTURE_SPEC,
	STOCK_BUYBACK_SPEC,
	createShareCapitalPresetTransform
} from "../domains/share-capital.js";
import {
	CONTROLLING_SHAREHOLDER_SPEC,
	SHAREHOLDER_COUNT_RANK_SPEC,
	SHAREHOLDER_COUNT_SPEC,
	TOP_FLOAT_SHAREHOLDERS_SPEC,
	TOP_SHAREHOLDERS_SPEC,
	createShareholderResearchPresetTransform
} from "../domains/shareholder.js";
import {
	buildBlockTradePresetSummary,
	buildShareholderChangePresetSummary,
	buildTopShareholderDetailPresetSummary,
	createStockEventPresetTransform,
	getBlockTradeResultSetSpec,
	getShareholderChangeResultSetSpec,
	getTopShareholderDetailResultSetSpec
} from "../domains/stock-events.js";
import {
	BLOCK_TRADE_INTENTION_SPEC,
	CAPITAL_FLOW_SPEC,
	LIMIT_DOWN_ANALYSIS_SPEC,
	LIMIT_UP_ANALYSIS_SPEC,
	MARGIN_TRADING_SPEC,
	REFINANCING_SPEC,
	createTradingInfoPresetTransform
} from "../domains/trading.js";
import { defineResultSetPreset } from "./result-set-preset.js";

function defineCustomPreset(transform) {
	return { transform };
}

function defineStaticPresets(entries) {
	return Object.fromEntries(entries.map(([name, getSpecs, summary]) => [name, defineResultSetPreset(getSpecs, summary)]));
}

function defineCustomPresets(entries) {
	return Object.fromEntries(entries.map(([name, transform]) => [name, defineCustomPreset(transform)]));
}

function defineFinancialsPresets(names) {
	return defineCustomPresets(names.map((name) => [name, createFinancialsPresetTransform(name)]));
}

function defineMainPositionPreset(name, specGetter, buildParams) {
	return [name, defineCustomPreset(createMainPositionPresetTransform(name, specGetter, buildParams))];
}

const REPORT_RATING_PRESETS = defineStaticPresets([[
	"report_rating_consensus",
	() => REPORT_RATING_RESULT_SET_SPECS,
	buildReportRatingSummary
]]);

const HOT_TOPIC_PRESETS = defineStaticPresets([
	[
		"hot_topic_board_family",
		() => HOT_TOPIC_BOARD_FAMILY_RESULT_SET_SPECS,
		buildHotTopicBoardFamilySummary
	],
	[
		"hot_topic_theme_library",
		() => HOT_TOPIC_THEME_LIBRARY_RESULT_SET_SPECS,
		buildHotTopicThemeLibrarySummary
	],
	[
		"hot_topic_event_driven",
		() => HOT_TOPIC_EVENT_DRIVEN_RESULT_SET_SPECS,
		buildHotTopicEventDrivenSummary
	],
	[
		"hot_topic_info_overview",
		() => HOT_TOPIC_INFO_OVERVIEW_RESULT_SET_SPECS,
		buildHotTopicInfoOverviewSummary
	]
]);

const BOARD_PRESETS = defineStaticPresets([
	[
		"board_cpbd_basic_info",
		() => BOARD_CPBD_BASIC_INFO_RESULT_SET_SPECS,
		buildBoardCpbdBasicInfoSummary
	],
	[
		"board_cpbd_detail",
		() => BOARD_CPBD_DETAIL_RESULT_SET_SPECS,
		buildBoardCpbdDetailSummary
	],
	[
		"board_cpbd_stage_return",
		() => BOARD_CPBD_STAGE_RETURN_RESULT_SET_SPECS,
		buildBoardCpbdStageReturnSummary
	],
	[
		"board_cpbd_market_stats",
		() => BOARD_CPBD_MARKET_STATS_RESULT_SET_SPECS,
		buildBoardCpbdMarketStatsSummary
	]
]);

const DIVIDEND_FINANCING_PRESETS = defineStaticPresets([
	[
		"dividend_financing_overview",
		() => DIVIDEND_FINANCING_OVERVIEW_RESULT_SET_SPECS,
		buildDividendFinancingOverviewSummary
	],
	[
		"dividend_chart",
		() => DIVIDEND_CHART_RESULT_SET_SPECS,
		buildDividendChartSummary
	],
	[
		"dividend_table",
		() => DIVIDEND_TABLE_RESULT_SET_SPECS,
		buildDividendTableSummary
	],
	[
		"dividend_viewer_filter",
		() => DIVIDEND_VIEWER_FILTER_RESULT_SET_SPECS,
		buildDividendViewerFilterSummary
	],
	[
		"dividend_viewer_compare",
		() => DIVIDEND_VIEWER_COMPARE_RESULT_SET_SPECS,
		buildDividendViewerCompareSummary
	],
	[
		"rights_issue_plan",
		() => RIGHTS_ISSUE_PLAN_RESULT_SET_SPECS,
		buildRightsIssuePlanSummary
	],
	[
		"placement_detail",
		() => PLACEMENT_DETAIL_RESULT_SET_SPECS,
		buildPlacementDetailSummary
	],
	[
		"holder_change_detail",
		() => HOLDER_CHANGE_DETAIL_RESULT_SET_SPECS,
		buildHolderChangeDetailSummary
	],
	[
		"holder_change_type",
		() => HOLDER_CHANGE_TYPE_RESULT_SET_SPECS,
		buildHolderChangeTypeSummary
	],
	[
		"refinancing_plan",
		() => REFINANCING_PLAN_RESULT_SET_SPECS,
		buildRefinancingPlanSummary
	],
	[
		"dividend_history_payout",
		() => DIVIDEND_HISTORY_PAYOUT_RESULT_SET_SPECS,
		buildDividendHistoryPayoutSummary
	],
	[
		"dividend_history_yield",
		() => DIVIDEND_HISTORY_YIELD_RESULT_SET_SPECS,
		buildDividendHistoryYieldSummary
	],
	[
		"dividend_rank_payout",
		() => DIVIDEND_RANK_PAYOUT_RESULT_SET_SPECS,
		buildDividendRankPayoutSummary
	],
	[
		"dividend_rank_yield",
		() => DIVIDEND_RANK_YIELD_RESULT_SET_SPECS,
		buildDividendRankYieldSummary
	],
	[
		"dividend_rank_cashfin_ratio",
		() => DIVIDEND_RANK_CASHFIN_RATIO_RESULT_SET_SPECS,
		buildDividendRankCashfinRatioSummary
	]
]);

const COMPANY_PRESETS = defineCustomPresets([
	["company_overview", transformCompanyOverviewPreset],
	["company_basic_info", createCompanyGsgkPresetTransform("company_basic_info", () => COMPANY_BASIC_INFO_SPEC)],
	["company_issuance_trading", createCompanyGsgkPresetTransform("company_issuance_trading", () => COMPANY_ISSUANCE_TRADING_SPEC)],
	["company_executives", createCompanyGsgkPresetTransform("company_executives", () => COMPANY_EXECUTIVES_SPEC)],
	["company_affiliates", createCompanyGsgkPresetTransform("company_affiliates", () => COMPANY_AFFILIATES_SPEC)]
]);

const TRADING_PRESETS = defineCustomPresets([
	["block_trade_intention", createTradingInfoPresetTransform("block_trade_intention", () => BLOCK_TRADE_INTENTION_SPEC)],
	["margin_trading", createTradingInfoPresetTransform("margin_trading", () => MARGIN_TRADING_SPEC)],
	["refinancing", createTradingInfoPresetTransform("refinancing", () => REFINANCING_SPEC)],
	["capital_flow", createTradingInfoPresetTransform("capital_flow", () => CAPITAL_FLOW_SPEC)],
	["limit_up_analysis", createTradingInfoPresetTransform("limit_up_analysis", () => LIMIT_UP_ANALYSIS_SPEC)],
	["limit_down_analysis", createTradingInfoPresetTransform("limit_down_analysis", () => LIMIT_DOWN_ANALYSIS_SPEC)]
]);

const DRAGON_TIGER_PRESETS = defineCustomPresets([["dragon_tiger_dates", createDragonTigerPresetTransform("dragon_tiger_dates", "dates")], ["dragon_tiger_list", createDragonTigerPresetTransform("dragon_tiger_list", "list")]]);

const STOCK_EVENT_PRESETS = defineCustomPresets([
	["shareholder_change", createStockEventPresetTransform("shareholder_change", getShareholderChangeResultSetSpec, buildShareholderChangePresetSummary)],
	["block_trade", createStockEventPresetTransform("block_trade", getBlockTradeResultSetSpec, buildBlockTradePresetSummary)],
	["top_shareholder_detail", createStockEventPresetTransform("top_shareholder_detail", getTopShareholderDetailResultSetSpec, buildTopShareholderDetailPresetSummary)]
]);

const MAIN_POSITION_PRESETS = Object.fromEntries([
	defineMainPositionPreset("institutional_holding_summary", () => INSTITUTIONAL_HOLDING_SUMMARY_SPEC, (request, code) => ({
		code,
		fixedTag: "jgcg",
		firstEnter: asNonNegativeIntegerString(request.cursor ?? request.clickIndex, "0"),
		pageNo: asNonNegativeIntegerString(request.pageNo, "1"),
		pageSize: asNonNegativeIntegerString(request.pageSize, "20")
	})),
	defineMainPositionPreset("institutional_holding_dates", () => INSTITUTIONAL_HOLDING_DATES_SPEC, (request, code) => ({
		code,
		fixedTag: asOptionalString(String(request.fixedTag ?? "")) ?? "jgcg"
	})),
	defineMainPositionPreset("institutional_holding_overview", () => INSTITUTIONAL_HOLDING_OVERVIEW_SPEC, (request, code) => ({
		code,
		fixedTag: "jgcgqk",
		reportDate: asOptionalString(String(request.reportDate ?? request.endDate ?? "")) ?? "",
		firstEnter: asNonNegativeIntegerString(request.cursor ?? request.clickIndex, "0"),
		pageNo: asNonNegativeIntegerString(request.pageNo, "1"),
		pageSize: asNonNegativeIntegerString(request.pageSize, "20")
	})),
	defineMainPositionPreset("institutional_holding_detail", () => INSTITUTIONAL_HOLDING_DETAIL_SPEC, (request, code) => ({
		code,
		sortType: asOptionalString(String(request.sortType ?? "")) ?? "0",
		reportDate: asOptionalString(String(request.reportDate ?? "")) ?? "",
		institutionType: asOptionalString(String(request.typeValue ?? "")) ?? "99",
		clickIndex: asNonNegativeIntegerString(request.clickIndex, "1"),
		pageNo: asNonNegativeIntegerString(request.pageNo, "1"),
		pageSize: asNonNegativeIntegerString(request.pageSize, "30")
	})),
	defineMainPositionPreset("northbound_funds", () => NORTHBOUND_FUNDS_SPEC, (request, code) => ({
		code,
		fixedTag: asOptionalString(String(request.fixedTag ?? "")) ?? "bszj",
		date: asOptionalString(String(request.date ?? request.extra ?? "")) ?? ""
	})),
	defineMainPositionPreset("institutional_holding_price_compare", () => INSTITUTIONAL_HOLDING_PRICE_COMPARE_SPEC, (request, code) => ({
		code,
		queryKey: asOptionalString(String(request.queryKey ?? "")) ?? "00101",
		compareFlag: asOptionalString(String(request.compareFlag ?? "")) ?? "0"
	}))
]);

const SHAREHOLDER_PRESETS = Object.fromEntries([
	["controlling_shareholder", defineCustomPreset(createShareholderResearchPresetTransform("controlling_shareholder", () => CONTROLLING_SHAREHOLDER_SPEC))],
	["shareholder_count", defineCustomPreset(createShareholderResearchPresetTransform("shareholder_count", () => SHAREHOLDER_COUNT_SPEC))],
	["shareholder_count_rank", defineCustomPreset(createShareholderResearchPresetTransform("shareholder_count_rank", () => SHAREHOLDER_COUNT_RANK_SPEC))],
	["top_float_shareholders", defineCustomPreset(createShareholderResearchPresetTransform("top_float_shareholders", () => TOP_FLOAT_SHAREHOLDERS_SPEC))],
	["top_shareholders", defineCustomPreset(createShareholderResearchPresetTransform("top_shareholders", () => TOP_SHAREHOLDERS_SPEC))]
]);

const SHARE_CAPITAL_PRESETS = defineCustomPresets([
	["share_capital_structure", createShareCapitalPresetTransform("share_capital_structure", () => SHARE_CAPITAL_STRUCTURE_SPEC)],
	["share_capital_changes", createShareCapitalPresetTransform("share_capital_changes", () => SHARE_CAPITAL_CHANGES_SPEC)],
	["restricted_share_unlocks", createShareCapitalPresetTransform("restricted_share_unlocks", () => RESTRICTED_SHARE_UNLOCKS_SPEC)],
	["stock_buyback", createShareCapitalPresetTransform("stock_buyback", () => STOCK_BUYBACK_SPEC)]
]);

const FINANCIALS_PRESETS = defineFinancialsPresets([
	"income_statement",
	"cashflow_statement",
	"balance_sheet",
	"industry_rank",
	"valuation_rank",
	"financial_sector_indicators",
	"business_composition",
	"valuation_history",
	"employee_structure",
	"employee_efficiency"
]);

const FINANCIALS_STATIC_PRESETS = defineStaticPresets([[
	"earnings_warning",
	() => EARNINGS_WARNING_RESULT_SET_SPECS,
	buildEarningsWarningSummary
]]);

const INDUSTRY_PRESETS = {
	industry_chain: defineCustomPreset(transformIndustryChainPreset),
	...defineStaticPresets([
		[
			"industry_important_events",
			() => INDUSTRY_IMPORTANT_EVENTS_RESULT_SET_SPECS,
			buildIndustryImportantEventsSummary
		],
		[
			"board_valuation_query_type_01",
			() => INDUSTRY_VALUATION_QUERY_TYPE_01_RESULT_SET_SPECS,
			buildIndustryValuationQueryType01Summary
		],
		[
			"board_valuation_query_type_02",
			() => INDUSTRY_VALUATION_QUERY_TYPE_02_RESULT_SET_SPECS,
			buildIndustryValuationQueryType02Summary
		]
	])
};

export const PRESET_REGISTRY = {
	...REPORT_RATING_PRESETS,
	...HOT_TOPIC_PRESETS,
	...BOARD_PRESETS,
	...DIVIDEND_FINANCING_PRESETS,
	...COMPANY_PRESETS,
	...TRADING_PRESETS,
	...DRAGON_TIGER_PRESETS,
	...STOCK_EVENT_PRESETS,
	...MAIN_POSITION_PRESETS,
	...SHAREHOLDER_PRESETS,
	...SHARE_CAPITAL_PRESETS,
	...FINANCIALS_PRESETS,
	...FINANCIALS_STATIC_PRESETS,
	...INDUSTRY_PRESETS
};

export const BUILTIN_PRESET_NAMES = Object.freeze(Object.keys(PRESET_REGISTRY).sort((left, right) => left.localeCompare(right)));

export const BUILTIN_PRESET_NAME_SET = new Set(BUILTIN_PRESET_NAMES);

export const BUILTIN_PRESET_LIST_TEXT = BUILTIN_PRESET_NAMES.map((preset) => `\`${preset}\``).join(", ");
