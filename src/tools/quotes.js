import { Type } from "@sinclair/typebox";
import { DEFAULT_API_ENDPOINT, getEnvVar, jsonResult, logDebug } from "../tdx/market-data.js";
import { fetchQuotes, formatQuotesResult, validateCalcInfoParams } from "../tdx/quotes.js";

export const TdxQuotesToolSchema = Type.Object({
	code: Type.String({ description: "证券代码（通常为6位数字）。示例：'600519'（沪市主板）、'000001'（深市主板）、'688318'（科创板）、'300750'（创业板）、'880564'（板块指数）。" }),
	setcode: Type.String({ description: "⚠️【重要】市场代码，必须与 code 匹配！'1'=上海交易所（沪市），'0'=深圳交易所（深市），'2'=北京交易所（北交所）。code 和 setcode 不匹配会导致查询失败或返回错误数据！" }),
	hasHQInfo: Type.Optional(Type.String({
		default: "1",
		description: "是否包含行情信息：'0'=不包含，'1'=包含（默认）。当 hasCalcInfo='1' 时必须为 '1'。"
	})),
	hasExtInfo: Type.Optional(Type.String({
		default: "1",
		description: "是否包含扩展信息：'0'=不包含，'1'=包含（默认）。当 hasCalcInfo='1' 时必须为 '1'。"
	})),
	bspNum: Type.Optional(Type.String({
		default: "5",
		description: "盘口数量：'0'=不返回，'1'~'10'=返回指定数量盘口数据（默认 '5'）。"
	})),
	hasProInfo: Type.Optional(Type.String({
		default: "0",
		description: "是否包含专业信息：'0'=不包含（默认），'1'=包含。注意：获取 CalcInfo 时必须设为 '1'。"
	})),
	hasCalcInfo: Type.Optional(Type.String({
		default: "0",
		description: "是否包含计算信息：'0'=不包含（默认），'1'=包含。⚠️【重要】当 HasCalcInfo='1' 时，HasHQInfo、HasProInfo、HasExtInfo 必须同时设为 '1'，否则无法获取计算信息！"
	})),
	hasCwInfo: Type.Optional(Type.String({
		default: "0",
		description: "是否包含财务信息：'0'=不包含（默认），'1'=包含。"
	})),
	hasStatInfo: Type.Optional(Type.String({
		default: "0",
		description: "是否包含统计信息：'0'=不包含（默认），'1'=包含。"
	})),
	statParam: Type.Optional(Type.String({ description: "统计参数：当 hasStatInfo='1' 时生效，可选：'3'（3天）、'5'（5天）、'10'（10天）。" }))
}, { additionalProperties: false });

export function executeTdxQuotesTool(context) {
	return async (params) => {
		const { logger } = context;
		logger?.info(`tdx-finance: 开始执行行情查询 - code=${params.code}, setcode=${params.setcode}`);
		// LLM 客户端可能把纯数字的 code/setcode 传成 number，先规范化为字符串再做校验
		params.code = params.code == null ? "" : String(params.code);
		params.setcode = params.setcode == null ? "" : String(params.setcode);
		if (!params.code.trim() || !params.setcode.trim()) return jsonResult({
			error: "缺少必填参数：code / setcode",
			params
		});
		const calcInfoValidationError = validateCalcInfoParams(params);
		if (calcInfoValidationError) {
			logger?.warn(`tdx-finance: 行情查询参数校验失败 - ${calcInfoValidationError}`);
			return jsonResult({
				error: calcInfoValidationError,
				params
			});
		}
		try {
			const apiEndpoint = context.apiEndpoint || getEnvVar("TDX_API_ENDPOINT") || DEFAULT_API_ENDPOINT;
			logDebug(logger, `tdx-finance: 使用 API 端点: ${apiEndpoint}`);
			return formatQuotesResult(await fetchQuotes(params, apiEndpoint, context.tdxApiToken, logger), logger);
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			logger?.error(`tdx-finance: 行情查询失败 - ${errorMsg}`);
			logger?.error(`tdx-finance: 请求参数 - ${JSON.stringify(params)}`);
			return jsonResult({
				error: errorMsg,
				params
			});
		}
	};
}

export const TDX_QUOTES_TOOL_DESCRIPTION = `
实时行情查询工具。
用于查询股票、指数、板块等证券品种的实时行情，可按需返回基础行情、扩展信息、盘口、专业信息、财务信息和统计信息。

## 关键要求

- \`code\` 与 \`setcode\` 必须匹配，否则容易返回错误结果
- \`setcode="1"\` 通常对应沪市，\`setcode="0"\` 对应深市，\`setcode="2"\` 对应北交所
- 当 \`hasCalcInfo="1"\` 时，\`hasHQInfo\`、\`hasExtInfo\`、\`hasProInfo\` 需要同时设为 \`"1"\`

## 常用参数

| 参数 | 必填 | 说明 |
|------|------|------|
| code | 是 | 证券代码，如 \`600519\`、\`000001\`、\`399001\`、\`880564\` |
| setcode | 是 | 市场代码，\`1\`=沪市，\`0\`=深市，\`2\`=北交所 |
| hasHQInfo | 否 | 是否返回基础行情，默认 \`1\` |
| hasExtInfo | 否 | 是否返回扩展信息，默认 \`1\` |
| bspNum | 否 | 返回盘口档位数，默认 \`5\` |
| hasProInfo | 否 | 是否返回专业信息，默认 \`0\` |
| hasCalcInfo | 否 | 是否返回计算指标，默认 \`0\` |
| hasCwInfo | 否 | 是否返回财务信息，默认 \`0\` |
| hasStatInfo | 否 | 是否返回统计信息，默认 \`0\` |

## 使用示例

\`\`\`bash
tdx_quotes code="600519" setcode="1"
tdx_quotes code="000001" setcode="0" hasExtInfo="0" bspNum="0"
tdx_quotes code="399001" setcode="0"
\`\`\`
`;
