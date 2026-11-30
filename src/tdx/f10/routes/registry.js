import { asOptionalString } from "../core/utils.js";

function getOptionalValue(params, key) {
	const value = params[key];
	if (typeof value === "number" && Number.isFinite(value)) return Math.trunc(value).toString();
	return asOptionalString(value);
}

function hasValue(params, key) {
	return getOptionalValue(params, key) !== void 0;
}

function buildFixedValueEntry(args) {
	return {
		entry: args.entry,
		coverage: args.coverage,
		variants: args.variants.map((variant) => ({
			mode: args.mode,
			preset: variant.preset,
			selectorSummary: `${args.selectorField}=${variant.selectorValue}`,
			description: variant.description,
			example: variant.example,
			match: (params) => getOptionalValue(params, args.selectorField) === variant.selectorValue
		}))
	};
}

const STRUCTURED_ROUTE_REGISTRY = [
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_ybpj",
		selectorField: "fixedTag",
		mode: "code-fixed-tag",
		variants: [{
			selectorValue: "yzyq",
			preset: "report_rating_consensus",
			description: "研报评级一致预期",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_ybpj",
				code: "000001",
				fixedTag: "yzyq"
			}
		}, {
			// yjyg：服务端可达（ErrorCode=0）但当前恒返回空表，无法确认列结构，
			// 故不挂 preset，原样透传 response.data；待确认列结构后再补转换预设
			selectorValue: "yjyg",
			description: "业绩预告（服务端当前返回空表，原始透传）",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_ybpj",
				code: "000001",
				fixedTag: "yjyg"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_rdtc",
		selectorField: "fixedTag",
		mode: "code-fixed-tag",
		variants: [
			{
				selectorValue: "zttzbkz",
				preset: "hot_topic_board_family",
				description: "热点题材板块族谱",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_rdtc",
					code: "000001",
					fixedTag: "zttzbkz"
				}
			},
			{
				selectorValue: "zttzztk",
				preset: "hot_topic_theme_library",
				description: "热点题材主题库",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_rdtc",
					code: "000001",
					fixedTag: "zttzztk"
				}
			},
			{
				selectorValue: "sjcd",
				preset: "hot_topic_event_driven",
				description: "热点题材事件驱动",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_rdtc",
					code: "000001",
					fixedTag: "sjcd"
				}
			},
			{
				selectorValue: "xxmmg",
				preset: "hot_topic_info_overview",
				description: "热点题材信息面概览",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_rdtc",
					code: "000001",
					fixedTag: "xxmmg"
				}
			}
		]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_zxts",
		selectorField: "fixedTag",
		mode: "code-fixed-tag-extra",
		variants: [{
			selectorValue: "gsgy",
			preset: "company_overview",
			description: "公司概要",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_zxts",
				code: "000001",
				fixedTag: "gsgy"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_gsgk",
		selectorField: "fixedTag",
		mode: "fixed-tag-code-extra",
		variants: [
			{
				selectorValue: "0",
				preset: "company_basic_info",
				description: "公司基本信息",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "0",
					code: "000001"
				}
			},
			{
				selectorValue: "8",
				preset: "company_issuance_trading",
				description: "发行与交易",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "8",
					code: "000001"
				}
			},
			{
				selectorValue: "20",
				preset: "company_executives",
				description: "董监高信息",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "20",
					code: "000001"
				}
			},
			{
				selectorValue: "3",
				preset: "company_affiliates",
				description: "参股控股公司",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "3",
					code: "000001"
				}
			},
			{
				selectorValue: "4",
				preset: "employee_structure",
				description: "员工构成",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "4",
					code: "000001"
				}
			},
			{
				selectorValue: "5",
				preset: "employee_efficiency",
				description: "员工效益",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gsgk",
					fixedTag: "5",
					code: "000001"
				}
			}
		]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_gbjg",
		selectorField: "fixedTag",
		mode: "code-fixed-tag",
		variants: [
			{
				selectorValue: "gbjg",
				preset: "share_capital_structure",
				description: "股本结构",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gbjg",
					code: "000001",
					fixedTag: "gbjg"
				}
			},
			{
				selectorValue: "gbbd",
				preset: "share_capital_changes",
				description: "股本变动",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gbjg",
					code: "000001",
					fixedTag: "gbbd"
				}
			},
			{
				selectorValue: "xslt",
				preset: "restricted_share_unlocks",
				description: "限售解禁",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gbjg",
					code: "000001",
					fixedTag: "xslt"
				}
			},
			{
				selectorValue: "gphg",
				preset: "stock_buyback",
				description: "股票回购",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gbjg",
					code: "000001",
					fixedTag: "gphg"
				}
			}
		]
	}),
	{
		entry: "TdxSharePCCW.tdxf10_gg_gdyj",
		variants: [
			{
				mode: "code-date-range-page",
				preset: "shareholder_change",
				selectorSummary: "fixedTag=cgbd 或仅传 beginDate/endDate",
				description: "股东增减持",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "cgbd",
					beginDate: "20240101",
					endDate: "20241231"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "cgbd" || !hasValue(params, "fixedTag") && (hasValue(params, "beginDate") || hasValue(params, "endDate"))
			},
			{
				mode: "code-date-range-page",
				preset: "institutional_holding_summary",
				selectorSummary: "fixedTag=jgcg",
				description: "机构持股汇总",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "jgcg",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "jgcg"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "institutional_holding_overview",
				selectorSummary: "fixedTag=jgcgqk",
				description: "机构持股整体分布",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "jgcgqk",
					reportDate: "20241231",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "jgcgqk"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "controlling_shareholder",
				selectorSummary: "fixedTag=kggd",
				description: "控股股东与实控人",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "kggd",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "kggd"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "shareholder_count",
				selectorSummary: "fixedTag=gdrs",
				description: "股东人数",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "gdrs",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "gdrs"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "shareholder_count_rank",
				selectorSummary: "fixedTag=thygdrs",
				description: "股东人数排名",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "thygdrs",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "thygdrs"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "top_float_shareholders",
				selectorSummary: "fixedTag=ltgd",
				description: "十大流通股东",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "ltgd",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "ltgd"
			},
			{
				mode: "code-fixed-tag-report-cursor-page",
				preset: "top_shareholders",
				selectorSummary: "fixedTag=sdgdbgq",
				description: "十大股东",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_gdyj",
					code: "000001",
					fixedTag: "sdgdbgq",
					pageNo: "1",
					pageSize: "20"
				},
				match: (params) => getOptionalValue(params, "fixedTag") === "sdgdbgq"
			}
		]
	},
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_comreq",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "fixed-tag-code",
		variants: [{
			selectorValue: "jgcg",
			preset: "institutional_holding_dates",
			description: "机构持股可用报告期",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_comreq",
				fixedTag: "jgcg",
				code: "000001"
			}
		}, {
			selectorValue: "jglhb",
			preset: "dragon_tiger_dates",
			description: "龙虎榜可用日期",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_comreq",
				fixedTag: "jglhb",
				code: "000001"
			}
		}]
	}),
	{
		entry: "TdxSharePCCW.tdxf10_gg_gdyj_jgcgmx",
		variants: [{
			mode: "code-sort-report-type-click-page",
			preset: "institutional_holding_detail",
			selectorSummary: "no extra selector",
			description: "机构持股明细",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_gdyj_jgcgmx",
				code: "000001",
				sortType: "0",
				reportDate: "20241231",
				typeValue: "99"
			},
			match: () => true
		}]
	},
	buildFixedValueEntry({
		entry: "TdxShareCW.ph_agf10_gbgd_jgcc",
		coverage: "partial",
		selectorField: "queryKey",
		mode: "query-key-code-flag",
		variants: [{
			selectorValue: "00101",
			preset: "institutional_holding_price_compare",
			description: "机构持仓与股价对比",
			example: {
				entry: "TdxShareCW.ph_agf10_gbgd_jgcc",
				queryKey: "00101",
				code: "000001",
				compareFlag: "0"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxShareCW.ph_agf10_cw_lyb",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "fixed-tag-code",
		variants: [{
			selectorValue: "00101",
			preset: "income_statement",
			description: "利润表-报告期",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_lyb",
				fixedTag: "00101",
				code: "600036"
			}
		}, {
			selectorValue: "00102",
			preset: "income_statement",
			description: "利润表-单季度",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_lyb",
				fixedTag: "00102",
				code: "600036"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxShareCW.ph_agf10_cw_xjllb",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "fixed-tag-code",
		variants: [{
			selectorValue: "00101",
			preset: "cashflow_statement",
			description: "现金流量表-报告期",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_xjllb",
				fixedTag: "00101",
				code: "600036"
			}
		}, {
			selectorValue: "00102",
			preset: "cashflow_statement",
			description: "现金流量表-单季度",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_xjllb",
				fixedTag: "00102",
				code: "600036"
			}
		}]
	}),
	{
		entry: "TdxShareCW.ph_agf10_cw_zcfzb",
		variants: [{
			mode: "code-only",
			preset: "balance_sheet",
			selectorSummary: "no extra selector",
			description: "资产负债表",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_zcfzb",
				code: "600036"
			},
			match: () => true
		}]
	},
	{
		entry: "TdxSharePCCW.tdxf9_ag_cwsj_yjyj",
		variants: [{
			mode: "code-extra",
			preset: "earnings_warning",
			selectorSummary: "no extra selector",
			description: "业绩预警",
			example: {
				entry: "TdxSharePCCW.tdxf9_ag_cwsj_yjyj",
				code: "000526",
				extra: "gssz0000526"
			},
			match: () => true
		}]
	},
	buildFixedValueEntry({
		entry: "TdxShareCW.ph_agf10_hypm",
		coverage: "partial",
		selectorField: "queryKey",
		mode: "query-key-code-extra",
		variants: [{
			selectorValue: "00102",
			preset: "industry_rank",
			description: "行业财务排名",
			example: {
				entry: "TdxShareCW.ph_agf10_hypm",
				queryKey: "00102",
				code: "688318",
				extra: "20250930"
			}
		}, {
			selectorValue: "00105",
			preset: "valuation_rank",
			description: "行业估值排名",
			example: {
				entry: "TdxShareCW.ph_agf10_hypm",
				queryKey: "00105",
				code: "688318",
				extra: "20250930"
			}
		}]
	}),
	{
		entry: "TdxShareCW.ph_agf10_cw_zxzbxq",
		variants: [{
			mode: "code-extra",
			preset: "financial_sector_indicators",
			selectorSummary: "no extra selector",
			description: "金融行业专项指标",
			example: {
				entry: "TdxShareCW.ph_agf10_cw_zxzbxq",
				code: "600036",
				extra: "20250930"
			},
			match: () => true
		}]
	},
	buildFixedValueEntry({
		entry: "TdxShareCW.ph_agf10_jyfx",
		selectorField: "fixedTag",
		mode: "fixed-tag-code-extra",
		variants: [{
			selectorValue: "00202",
			preset: "business_composition",
			description: "主营构成",
			example: {
				entry: "TdxShareCW.ph_agf10_jyfx",
				fixedTag: "00202",
				code: "600519",
				extra: "20241231"
			}
		}]
	}),
	{
		entry: "TdxShareCW.ph_agf10_gzfx",
		variants: [{
			mode: "code-two-extras",
			preset: "valuation_history",
			selectorSummary: "no extra selector",
			description: "估值历史",
			example: {
				entry: "TdxShareCW.ph_agf10_gzfx",
				code: "000001",
				extraOne: "1Y",
				extraTwo: "PE"
			},
			match: () => true
		}]
	},
	{
		entry: "TdxSharePCCW.cfg_tk_gethy",
		variants: [{
			mode: "industry-code",
			preset: "industry_chain",
			selectorSummary: "no extra selector",
			description: "行业产业链",
			example: {
				entry: "TdxSharePCCW.cfg_tk_gethy",
				industryCode: "881426"
			},
			match: () => true
		}]
	},
	{
		entry: "TdxSharePCCW.skef10_hy_zxdt_hyzysj",
		variants: [{
			mode: "industry-title",
			preset: "industry_important_events",
			selectorSummary: "no extra selector",
			description: "行业重要事件",
			example: {
				entry: "TdxSharePCCW.skef10_hy_zxdt_hyzysj",
				industryCode: "881430"
			},
			match: () => true
		}]
	},
	{
		entry: "TdxShareCW.skef10_hy_zxdt_hyzysj",
		variants: [{
			mode: "industry-title",
			preset: "industry_important_events",
			selectorSummary: "no extra selector",
			description: "行业重要事件",
			example: {
				entry: "TdxShareCW.skef10_hy_zxdt_hyzysj",
				industryCode: "881430"
			},
			match: () => true
		}]
	},
	buildFixedValueEntry({
		entry: "TdxSharePCCW.skef10_bk_cpbd_jczl",
		selectorField: "branch",
		mode: "branch-code-time",
		variants: [
			{
				selectorValue: "001",
				preset: "board_cpbd_basic_info",
				description: "板块基础资料",
				example: {
					entry: "TdxSharePCCW.skef10_bk_cpbd_jczl",
					branch: "001",
					code: "880976"
				}
			},
			{
				selectorValue: "002",
				preset: "board_cpbd_detail",
				description: "板块详解",
				example: {
					entry: "TdxSharePCCW.skef10_bk_cpbd_jczl",
					branch: "002",
					code: "880976"
				}
			},
			{
				selectorValue: "003",
				preset: "board_cpbd_stage_return",
				description: "板块阶段涨幅",
				example: {
					entry: "TdxSharePCCW.skef10_bk_cpbd_jczl",
					branch: "003",
					code: "880976",
					timeType: "1m"
				}
			},
			{
				selectorValue: "004",
				preset: "board_cpbd_market_stats",
				description: "板块市场统计",
				example: {
					entry: "TdxSharePCCW.skef10_bk_cpbd_jczl",
					branch: "004",
					code: "880976"
				}
			}
		]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.skef10_hy_hydw_gzsppm",
		selectorField: "queryType",
		mode: "query-type-target-stock",
		variants: [{
			selectorValue: "01",
			preset: "board_valuation_query_type_01",
			description: "个股在板块中的估值对比",
			example: {
				entry: "TdxSharePCCW.skef10_hy_hydw_gzsppm",
				queryType: "01",
				targetCode: "881430",
				stockCode: "301073"
			}
		}, {
			selectorValue: "02",
			preset: "board_valuation_query_type_02",
			description: "板块或指数历史估值",
			example: {
				entry: "TdxSharePCCW.skef10_hy_hydw_gzsppm",
				queryType: "02",
				targetCode: "881430",
				stockCode: ""
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_iyds",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "code-fixed-tag-extra",
		variants: [{
			selectorValue: "yxsbxx",
			preset: "block_trade_intention",
			description: "大宗交易意向申报",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_iyds",
				code: "000001",
				fixedTag: "yxsbxx"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_jyds",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "code-fixed-tag-extra",
		variants: [
			{
				selectorValue: "jglhb",
				preset: "dragon_tiger_list",
				description: "龙虎榜明细",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "jglhb",
					extra: "20221129"
				}
			},
			{
				selectorValue: "dzjy",
				preset: "block_trade",
				description: "大宗交易明细",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "dzjy",
					extra: "20260107"
				}
			},
			{
				selectorValue: "rzrq",
				preset: "margin_trading",
				description: "融资融券",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "rzrq"
				}
			},
			{
				selectorValue: "zrq",
				preset: "refinancing",
				description: "转融券",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "zrq"
				}
			},
			{
				selectorValue: "zjlx",
				preset: "capital_flow",
				description: "资金流向",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "zjlx"
				}
			},
			{
				selectorValue: "ztfx",
				preset: "limit_up_analysis",
				description: "涨停分析",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "ztfx"
				}
			},
			{
				selectorValue: "dtfx",
				preset: "limit_down_analysis",
				description: "跌停分析",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_jyds",
					code: "000001",
					fixedTag: "dtfx"
				}
			}
		]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_zlcc",
		coverage: "partial",
		selectorField: "fixedTag",
		mode: "code-fixed-tag-date-three-extras",
		variants: [{
			selectorValue: "bszj",
			preset: "northbound_funds",
			description: "北向资金",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_zlcc",
				code: "000001",
				fixedTag: "bszj",
				date: "20241231"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_fhrz",
		selectorField: "fixedTag",
		mode: "code-fixed-tag",
		variants: [
			{
				selectorValue: "pxmz",
				preset: "dividend_financing_overview",
				description: "分红与募资概览",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "000001",
					fixedTag: "pxmz"
				}
			},
			{
				selectorValue: "fh",
				preset: "dividend_chart",
				description: "分红图",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "000001",
					fixedTag: "fh"
				}
			},
			{
				selectorValue: "pf",
				preset: "rights_issue_plan",
				description: "配股已实施方案与预案",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "000001",
					fixedTag: "pf"
				}
			},
			{
				selectorValue: "zfpg",
				preset: "placement_detail",
				description: "增发获配明细",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "000001",
					fixedTag: "zfpg"
				}
			},
			{
				selectorValue: "zf",
				preset: "refinancing_plan",
				description: "增发方案与实施",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "000001",
					fixedTag: "zf"
				}
			},
			{
				selectorValue: "fhlszs_glzfl",
				preset: "dividend_history_payout",
				description: "分红历史走势-股利支付率",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "601086",
					fixedTag: "fhlszs_glzfl"
				}
			},
			{
				selectorValue: "fhlszs_gxl",
				preset: "dividend_history_yield",
				description: "分红历史走势-股息率",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "601086",
					fixedTag: "fhlszs_gxl"
				}
			},
			{
				selectorValue: "fhpm_glzfl",
				preset: "dividend_rank_payout",
				description: "分红排名-股利支付率",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "601086",
					fixedTag: "fhpm_glzfl"
				}
			},
			{
				selectorValue: "fhpm_gxl",
				preset: "dividend_rank_yield",
				description: "分红排名-股息率",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "601086",
					fixedTag: "fhpm_gxl"
				}
			},
			{
				selectorValue: "fhpm_pxrzb",
				preset: "dividend_rank_cashfin_ratio",
				description: "分红排名-派现融资比",
				example: {
					entry: "TdxSharePCCW.tdxf10_gg_fhrz",
					code: "601086",
					fixedTag: "fhpm_pxrzb"
				}
			}
		]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_fhrz_fh",
		selectorField: "fixedTag",
		mode: "code-fixed-tag-extra",
		variants: [{
			selectorValue: "fh",
			preset: "dividend_table",
			description: "分红表",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_fhrz_fh",
				code: "000001",
				fixedTag: "fh",
				extra: "1"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_sj",
		selectorField: "fixedTag",
		mode: "fixed-tag-code-two-extras",
		variants: [{
			selectorValue: "qhgp",
			preset: "dividend_viewer_filter",
			description: "分红视界-股票筛选",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_sj",
				fixedTag: "qhgp",
				code: "000001",
				extraOne: "0",
				extraTwo: ""
			}
		}, {
			selectorValue: "fh_sj",
			preset: "dividend_viewer_compare",
			description: "分红视界-对比数据",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_sj",
				fixedTag: "fh_sj",
				code: "000001",
				extraOne: "0",
				extraTwo: "000001,600000,600016,600036,600015,601988,601398,601166"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "tdxf10_gg_sj",
		selectorField: "fixedTag",
		mode: "fixed-tag-code-two-extras",
		variants: [{
			selectorValue: "fh_sj",
			preset: "dividend_viewer_compare",
			description: "分红视界-对比数据",
			example: {
				entry: "tdxf10_gg_sj",
				fixedTag: "fh_sj",
				code: "000001",
				extraOne: "0",
				extraTwo: "000001,600000,600016,600036,600015,601988,601398,601166"
			}
		}]
	}),
	buildFixedValueEntry({
		entry: "TdxSharePCCW.tdxf10_gg_gdyjcgmx",
		selectorField: "fixedTag",
		mode: "fixed-tag-code-three-extras",
		variants: [{
			selectorValue: "gdjc",
			preset: "holder_change_detail",
			description: "股东进出详情",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_gdyjcgmx",
				fixedTag: "gdjc",
				code: "000001",
				extraOne: "9900002221",
				extraTwo: "8000056",
				extraThree: "1"
			}
		}, {
			selectorValue: "gdjcmxrq",
			preset: "holder_change_type",
			description: "股东进出详情-类别",
			example: {
				entry: "TdxSharePCCW.tdxf10_gg_gdyjcgmx",
				fixedTag: "gdjcmxrq",
				code: "",
				extraOne: "9900002221",
				extraTwo: "8000056",
				extraThree: "1"
			}
		}]
	})
];

const ROUTES_BY_ENTRY = new Map(STRUCTURED_ROUTE_REGISTRY.map((definition) => [definition.entry, definition]));

function buildNoMatchMessage(definition, entry) {
	const selectors = definition.variants.map((variant) => variant.selectorSummary).filter((selector) => selector !== "no extra selector");
	if (entry === "TdxSharePCCW.tdxf10_gg_gdyj") return `entry ${entry} 缺少可用于自动推导的判别参数；请使用 fixedTag=cgbd 并提供 beginDate/endDate，或使用 fixedTag=jgcg/jgcgqk/kggd/gdrs/thygdrs/ltgd/sdgdbgq。`;
	if (selectors.length === 0) return `entry ${entry} 未命中自动推导规则，请显式传 mode。`;
	return `entry ${entry} 未命中自动推导规则；可用判别参数：${selectors.join("；")}。`;
}

function getStructuredRouteDefinition(entry) {
	return ROUTES_BY_ENTRY.get(entry);
}

export function resolveStructuredRoute(entry, params) {
	const definition = getStructuredRouteDefinition(entry);
	if (!definition) return;
	const matches = definition.variants.filter((variant) => variant.match(params));
	if (matches.length === 0) {
		if ((definition.coverage ?? "full") === "partial") return;
		throw new Error(buildNoMatchMessage(definition, entry));
	}
	if (matches.length > 1) throw new Error(`entry ${entry} 命中了多个自动推导规则：${matches.map((variant) => variant.selectorSummary).join("；")}。`);
	const [match] = matches;
	return {
		entry,
		mode: match.mode,
		preset: match.preset,
		selectorSummary: match.selectorSummary,
		description: match.description,
		example: match.example,
		coverage: definition.coverage ?? "full"
	};
}

export function getStructuredRouteDocRows() {
	return STRUCTURED_ROUTE_REGISTRY.flatMap((definition) => definition.variants.filter((variant) => variant.preset).map((variant) => ({
		entry: definition.entry,
		selector: variant.selectorSummary,
		mode: variant.mode,
		preset: variant.preset ?? "",
		description: variant.description,
		example: variant.example
	})));
}
