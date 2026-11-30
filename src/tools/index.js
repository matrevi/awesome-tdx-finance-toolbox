import { TDX_API_DATA_TOOL_DESCRIPTION, TdxApiDataToolSchema, executeTdxApiDataTool } from "./api-data.js";
import { TDX_INDEX_LIST_TOOL_DESCRIPTION, TdxIndexListToolSchema, executeTdxIndexListTool } from "./index-list.js";
import {
	TDX_INDICATOR_SELECT_TOOL_DESCRIPTION,
	TdxIndicatorSelectToolSchema,
	executeTdxIndicatorSelectTool
} from "./indicator-select.js";
import {
	TDX_INDUSTRY_LIST_TOOL_DESCRIPTION,
	TdxIndustryListToolSchema,
	executeTdxIndustryListTool
} from "./industry-list.js";
import { TDX_KLINE_TOOL_DESCRIPTION, TdxKlineToolSchema, executeTdxKlineTool } from "./kline.js";
import {
	TDX_LOOKUP_STOCK_TOOL_DESCRIPTION,
	TdxLookupStockToolSchema,
	executeTdxLookupStockTool
} from "./lookup-stock.js";
import { TDX_QUOTES_TOOL_DESCRIPTION, TdxQuotesToolSchema, executeTdxQuotesTool } from "./quotes.js";
import { TDX_SCREENER_TOOL_DESCRIPTION, TdxScreenerToolSchema, executeTdxScreenerTool } from "./screener.js";

const STATIC_TOOLS = [
	{
		name: "tdx_api_data",
		label: "TDX API Data",
		description: TDX_API_DATA_TOOL_DESCRIPTION,
		parameters: TdxApiDataToolSchema,
		createExecute: executeTdxApiDataTool
	},
	{
		name: "tdx_quotes",
		label: "TDX Quotes",
		description: TDX_QUOTES_TOOL_DESCRIPTION,
		parameters: TdxQuotesToolSchema,
		createExecute: executeTdxQuotesTool
	},
	{
		name: "tdx_kline",
		label: "TDX K-Line",
		description: TDX_KLINE_TOOL_DESCRIPTION,
		parameters: TdxKlineToolSchema,
		createExecute: executeTdxKlineTool
	},
	{
		name: "tdx_lookup_stock",
		label: "TDX Lookup Stock",
		description: TDX_LOOKUP_STOCK_TOOL_DESCRIPTION,
		parameters: TdxLookupStockToolSchema,
		createExecute: executeTdxLookupStockTool
	},
	{
		name: "tdx_screener",
		label: "TDX Screener",
		description: TDX_SCREENER_TOOL_DESCRIPTION,
		parameters: TdxScreenerToolSchema,
		createExecute: executeTdxScreenerTool
	},
	{
		name: "tdx_indicator_select",
		label: "TDX Indicator Select",
		description: TDX_INDICATOR_SELECT_TOOL_DESCRIPTION,
		parameters: TdxIndicatorSelectToolSchema,
		createExecute: executeTdxIndicatorSelectTool
	},
	{
		name: "tdx_index_list",
		label: "TDX Index List",
		description: TDX_INDEX_LIST_TOOL_DESCRIPTION,
		parameters: TdxIndexListToolSchema,
		createExecute: executeTdxIndexListTool
	},
	{
		name: "tdx_industry_list",
		label: "TDX Industry List",
		description: TDX_INDUSTRY_LIST_TOOL_DESCRIPTION,
		parameters: TdxIndustryListToolSchema,
		createExecute: executeTdxIndustryListTool
	}
];

export function createTools({ logger, tdxApiToken, apiEndpoint } = {}) {
	const context = { logger, tdxApiToken, apiEndpoint };
	return STATIC_TOOLS.map(({ createExecute, ...tool }) => {
		const execute = createExecute(context);
		return {
			...tool,
			execute: (args, callContext) => execute(args ?? {}, callContext)
		};
	});
}
