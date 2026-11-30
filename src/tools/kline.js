import { Type } from "@sinclair/typebox";
import { fetchKline, formatKlineResult } from "../tdx/kline.js";
import { DEFAULT_API_ENDPOINT, getEnvVar, jsonResult, logDebug } from "../tdx/market-data.js";

export const TdxKlineToolSchema = Type.Object({
	code: Type.String({ description: "证券代码（通常为6位数字）。示例：'600519'（沪市主板）、'000001'（深市主板）、'688318'（科创板）。" }),
	setcode: Type.String({ description: "⚠️【重要】市场代码，必须与 code 匹配！'1'=上海交易所（沪市），'0'=深圳交易所（深市），'2'=北京交易所（北交所）。" }),
	period: Type.Optional(Type.String({
		default: "0",
		description: "K线周期：'0'=5分钟（默认）, '1'=15分钟, '2'=30分钟, '3'=1小时, '4'=日线, '5'=周线, '6'=月线, '7'=1分钟, '8'=多分钟, '9'=多天线, '10'=季线, '11'=年线, '12'=5秒线, '13'=多秒线"
	})),
	wantNum: Type.Optional(Type.String({
		default: "100",
		description: "请求K线数量（1-1000），默认100根K线"
	})),
	startxh: Type.Optional(Type.String({
		default: "0",
		description: "开始位置（倒序，0=最新），默认0"
	})),
	tqFlag: Type.Optional(Type.String({
		default: "11",
		description: "复权方式：'0'=不复权, '11'=前复权（默认）, '12'=后复权"
	})),
	hasAttachInfo: Type.Optional(Type.String({
		default: "1",
		description: "是否返回附加行情信息：'0'=不返回，'1'=返回（默认）"
	})),
	hasLtgb: Type.Optional(Type.String({
		default: "0",
		description: "是否返回流通股本：'0'=不返回（默认），'1'=返回"
	})),
	hasIpoPrice: Type.Optional(Type.String({
		default: "0",
		description: "是否返回发行价：'0'=不返回（默认），'1'=返回"
	}))
}, { additionalProperties: false });

export function executeTdxKlineTool(context) {
	return async (params) => {
		const { logger } = context;
		logger?.info(`tdx-finance: 开始执行K线查询 - code=${params.code}, setcode=${params.setcode}, period=${params.period ?? "0"}`);
		// LLM 客户端可能把纯数字的 code/setcode 传成 number，先规范化为字符串再做校验
		params.code = params.code == null ? "" : String(params.code);
		params.setcode = params.setcode == null ? "" : String(params.setcode);
		if (!params.code.trim() || !params.setcode.trim()) return jsonResult({
			error: "缺少必填参数：code / setcode",
			params
		});
		try {
			const apiEndpoint = context.apiEndpoint || getEnvVar("TDX_API_ENDPOINT") || DEFAULT_API_ENDPOINT;
			logDebug(logger, `tdx-finance: 使用 API 端点: ${apiEndpoint}`);
			return formatKlineResult(await fetchKline(params, apiEndpoint, context.tdxApiToken, logger), logger);
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			logger?.error(`tdx-finance: K线查询失败 - ${errorMsg}`);
			logger?.error(`tdx-finance: 请求参数 - ${JSON.stringify(params)}`);
			return jsonResult({
				error: errorMsg,
				params
			});
		}
	};
}

export const TDX_KLINE_TOOL_DESCRIPTION = `
K 线查询工具。
用于查询股票、指数、板块等证券品种的 K 线数据，支持分钟线、日线、周线、月线以及前复权、后复权。

## 关键要求

- \`code\` 与 \`setcode\` 必须匹配
- \`period\` 默认 \`0\`，表示 5 分钟线
- \`tqFlag\` 默认 \`11\`，表示前复权

## 常用参数

| 参数 | 必填 | 说明 |
|------|------|------|
| code | 是 | 证券代码 |
| setcode | 是 | 市场代码，\`1\`=沪市，\`0\`=深市，\`2\`=北交所 |
| period | 否 | 周期代码，常用 \`0\`=5 分钟、\`4\`=日线、\`5\`=周线、\`6\`=月线 |
| wantNum | 否 | 返回 K 线条数，默认 \`100\` |
| startxh | 否 | 起始偏移，默认 \`0\` |
| tqFlag | 否 | 复权方式，\`0\`=不复权，\`11\`=前复权，\`12\`=后复权 |
| hasAttachInfo | 否 | 是否附带附加信息，默认 \`1\` |
| hasLtgb | 否 | 是否附带流通股本信息，默认 \`0\` |
| hasIpoPrice | 否 | 是否附带发行价信息，默认 \`0\` |

## 使用示例

\`\`\`bash
tdx_kline code="600519" setcode="1" period="4"
tdx_kline code="000001" setcode="0" period="0" wantNum="120"
tdx_kline code="399001" setcode="0" period="4"
\`\`\`
`;
