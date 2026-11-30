import { Type } from "@sinclair/typebox";
import {
	DEFAULT_SCREENER_ENDPOINT,
	fetchScreener,
	formatScreenerResult,
	getEnvVar,
	jsonResult,
	logDebug
} from "../tdx/screener.js";

export const TdxScreenerToolSchema = Type.Object({
	message: Type.String({ description: "自然语言查询指令。示例：'涨停'、'跌停'、'放量'、'主力流入'、'破位'、'金叉'等" }),
	rang: Type.Optional(Type.String({
		default: "AG",
		description: "市场范围代码：'AG'=A股（默认）, 'JJ'=基金, 'ZS'=指数, 'ZG-JJJL'=基金经理, 'GG-GP'=港股"
	})),
	pageNo: Type.Optional(Type.String({
		default: "1",
		description: "页码，从1开始，默认'1'"
	})),
	pageSize: Type.Optional(Type.String({
		default: "10",
		description: "每页记录数，默认'10'，建议5-20"
	}))
}, { additionalProperties: false });

export function executeTdxScreenerTool(context) {
	return async (params) => {
		const { logger } = context;
		logger?.info(`tdx-finance: 开始执行选股查询 - message=${params.message}, rang=${params.rang ?? "AG"}`);
		if (!params.message?.trim()) return jsonResult({
			error: "缺少必填参数：message（查询条件）",
			params
		});
		try {
			const apiEndpoint = context.apiEndpoint || getEnvVar("TDX_SCREENER_ENDPOINT") || getEnvVar("TDX_API_ENDPOINT") || DEFAULT_SCREENER_ENDPOINT;
			logDebug(logger, `tdx-finance: 使用选股 API 端点: ${apiEndpoint}`);
			return formatScreenerResult(await fetchScreener(params, apiEndpoint, context.tdxApiToken, logger), params, logger);
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			logger?.error(`tdx-finance: 选股查询失败 - ${errorMsg}`);
			logger?.error(`tdx-finance: 请求参数 - ${JSON.stringify(params)}`);
			return jsonResult({
				error: errorMsg,
				params
			});
		}
	};
}

export const TDX_SCREENER_TOOL_DESCRIPTION = `
条件选股工具。
通过自然语言描述选股条件，返回符合条件的股票、基金、指数或港股结果列表。

## 参数说明

| 参数 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| message | 是 | - | 自然语言选股条件 |
| rang | 否 | \`AG\` | 市场范围 |
| pageNo | 否 | \`1\` | 页码，从 1 开始 |
| pageSize | 否 | \`10\` | 每页条数 |

## \`rang\` 可选值

| 取值 | 说明 |
|------|------|
| AG | A 股 |
| JJ | 基金 |
| ZS | 指数 |
| ZG-JJJL | 基金经理 |
| GG-GP | 港股 |

## 自然语言示例

- \`涨停\`
- \`3连板\`
- \`放量上涨\`
- \`主力净流入\`
- \`MACD金叉\`
- \`北向资金连续流入\`

## 使用示例

\`\`\`bash
tdx_screener message="涨停" rang="AG"
tdx_screener message="主力净流入" pageNo="2" pageSize="20"
tdx_screener message="放量上涨" rang="GG-GP"
\`\`\`
`;
