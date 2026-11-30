import { Type } from "@sinclair/typebox";
import { formatSearchResult, searchEntities } from "../tdx/lookup-stock.js";
import { jsonResult } from "../tdx/market-data.js";

export const TdxLookupStockToolSchema = Type.Object({
	query: Type.String({ description: "实体名称或别名，如'平安银行'、'茅台'、'腾讯'、'上证指数'等" }),
	range: Type.Optional(Type.String({
		default: "AG",
		description: "市场类型：'AG'=A股(默认), 'HK-GP'=港股股票, 'HK-JJ'=港股基金, 'JJ'=基金, 'MG-GP'=美股, 'ZS'=指数"
	}))
}, { additionalProperties: false });

export function executeTdxLookupStockTool(context) {
	return async (params) => {
		const { logger } = context;
		const range = params.range ?? "AG";
		logger?.info(`tdx-finance: 开始执行代码搜索 - query=${params.query}, range=${range}`);
		if (!params.query?.trim()) return jsonResult({
			error: "缺少必填参数：query（查询关键词）",
			params
		});
		const validRanges = [
			"AG",
			"HK-GP",
			"HK-JJ",
			"JJ",
			"MG-GP",
			"ZS"
		];
		if (!validRanges.includes(range)) return jsonResult({
			error: `无效的市场类型: ${range}，支持的类型: ${validRanges.join(", ")}`,
			params
		});
		try {
			return formatSearchResult(await searchEntities(params.query, range, context.tdxApiToken, logger), params.query, range);
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			logger?.error(`tdx-finance: 代码搜索失败 - ${errorMsg}`);
			return jsonResult({
				error: errorMsg,
				params
			});
		}
	};
}

export const TDX_LOOKUP_STOCK_TOOL_DESCRIPTION = `
证券代码检索工具。
根据名称、简称或别名检索股票、指数、基金、板块,等实体代码。适合在调用其他依赖代码参数的工具前，先查出正确代码。

## 常用参数

| 参数 | 必填 | 说明 |
|------|------|------|
| query | 是 | 查询词，如 \`平安银行\`、\`茅台\`、\`腾讯\`、\`上证指数\` |
| range | 否 | 检索范围，默认 \`AG\` |

## \`range\` 可选值

| 取值 | 说明 |
|------|------|
| AG | A 股 |
| HK-GP | 港股股票 |
| HK-JJ | 港股基金 |
| JJ | 基金 |
| MG-GP | 美股 |
| ZS | 指数 |

## 使用示例

\`\`\`bash
tdx_lookup_stock query="平安银行"
tdx_lookup_stock query="腾讯" range="HK-GP"
tdx_lookup_stock query="上证指数" range="ZS"
\`\`\`
`;
