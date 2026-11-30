import { Type } from "@sinclair/typebox";
import {
	DEFAULT_INDICATOR_SELECT_ENDPOINT,
	VALID_RANGES,
	fetchIndicatorSelect,
	formatIndicatorSelectResult,
	getEnvVar,
	jsonResult,
	logDebug
} from "../tdx/indicator-select.js";

export const TdxIndicatorSelectToolSchema = Type.Object({
	message: Type.String({ description: "金融指标数据查询条件。必须在一个 message 中同时包含“查询实体”和“查询目标”。支持单个或多个股票/指数/基金实体，也支持一个或多个指标、属性、资料项。示例：'贵州茅台 市盈率'、'宁德时代 主营构成'、'贵州茅台和宁德时代的市盈率、市净率'、'上证指数和创业板指 估值水平'。不支持只写主题词/概念词/产业链词，例如：'人工智能 AI 智能计算 产业链 概念板块'。" }),
	rang: Type.Optional(Type.String({
		default: "AG",
		description: "市场范围：'AG'=A股个股（默认）, 'ZS'=指数, 'JJ'=基金。"
	}))
}, { additionalProperties: false });

export function executeTdxIndicatorSelectTool(context) {
	return async (params) => {
		const { logger } = context;
		const rang = params.rang ?? "AG";
		logger?.info(`tdx-finance: 开始执行金融指标查询 - message=${params.message}, rang=${rang}`);
		if (!params.message?.trim()) return jsonResult({
			error: "缺少必填参数：message（查询条件）",
			params
		});
		if (!VALID_RANGES.includes(rang)) return jsonResult({
			error: `无效的市场范围: ${rang}，支持的范围: ${VALID_RANGES.join(", ")}`,
			params
		});
		try {
			const apiEndpoint = context.apiEndpoint || getEnvVar("TDX_INDICATOR_SELECT_ENDPOINT") || DEFAULT_INDICATOR_SELECT_ENDPOINT;
			logDebug(logger, `tdx-finance: 使用金融指标查询 API 端点: ${apiEndpoint}`);
			return formatIndicatorSelectResult(await fetchIndicatorSelect({
				...params,
				rang
			}, apiEndpoint, context.tdxApiToken, logger));
		} catch (err) {
			const errorMsg = err instanceof Error ? err.message : String(err);
			logger?.error(`tdx-finance: 金融指标查询失败 - ${errorMsg}`);
			logger?.error(`tdx-finance: 请求参数 - ${JSON.stringify(params)}`);
			return jsonResult({
				error: errorMsg,
				params: {
					...params,
					rang
				}
			});
		}
	};
}

export const TDX_INDICATOR_SELECT_TOOL_DESCRIPTION = `
金融指标查询入口工具。
适用于查询股票、指数、基金的指标数据、基础资料、财务指标、估值指标等结构化信息。

## 调用约束

- \`message\` 必须在一个字符串里同时包含“查询实体”和“查询目标”
- 查询实体必须能落到具体股票、指数或基金
- 一个 \`message\` 可以包含多个实体，也可以包含多个目标
- 多实体场景下，所有实体仍需是明确可识别的股票、指数或基金
- 不要只给主题词、概念词、板块词、产业链词
- 当 \`rang="AG"\` 时，\`message\` 必须对应具体 A 股股票； 当 \`rang="ZS"\` 时，\`message\` 必须对应具体指数代码； 当 \`rang="JJ"\` 时，\`message\` 必须对应具体基金代码
- 如果需求是“找某个主题下有哪些股票”，应改用 \`tdx_screener\`，或先用 \`tdx_lookup_stock\` 找到具体股票后再查

## 参数说明

| 参数 | 必填 | 默认值 | 说明 |
|------|------|--------|------|
| message | 是 | - | 单字符串自然语言查询，必须写成“实体 + 查询目标”；支持多个实体、多个目标 |
| rang | 否 | \`AG\` | 查询范围；当为 \`AG\` 时应理解为“查询 A 股个股属性/指标”，不是“在 A 股里按主题找股票” |

## \`rang\` 可选值

| 取值 | 说明 |
|------|------|
| AG | A 股 |
| ZS | 指数 |
| JJ | 基金 |

## 适用场景

- 查询个股估值、财务、主营构成、股本股东等指标
- 查询指数资料、行情指标、技术指标、估值水平
- 查询基金资料、净值指标、规模等信息

## 不适用场景

- \`人工智能 AI 智能计算 产业链 概念板块\`
- \`算力 概念 有哪些股票\`
- \`半导体 产业链\`
- \`高股息\`

以上问题不适合调用 \`tdx_indicator_select\`，因为它们缺少明确证券实体，或本质上属于主题发现/选股问题。

## 自然语言示例

- \`贵州茅台的市盈率和市净率\`
- \`宁德时代主营构成\`
- \`贵州茅台和宁德时代的市盈率、市净率\`
- \`中科曙光、寒武纪 概念板块、产业链\`
- \`上证指数近一年涨跌幅\`
- \`上证指数和创业板指 估值水平\`
- \`创业板指估值水平\`
- \`华夏上证50ETF基金规模\`
- \`中科曙光 概念板块\`
- \`寒武纪 产业链\`
`;
