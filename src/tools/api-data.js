import { Type } from "@sinclair/typebox";
import { resolveAuthHeaders } from "../tdx/f10/core/auth.js";
import { createValidationError, resolveEndpoint } from "../tdx/f10/core/errors.js";
import { DEFAULT_TIMEOUT_MS, postInternalApi } from "../tdx/f10/core/http.js";
import { jsonResult } from "../tdx/f10/core/utils.js";
import { ApiPrimitiveSchema, CommonOptionProperties } from "../tdx/f10/modes/common.js";
import { MODE_SCHEMAS, buildResolvedRequest } from "../tdx/f10/modes/registry.js";
import { normalizeTdxApiDataToolParams } from "../tdx/f10/normalize.js";
import { BUILTIN_PRESET_LIST_TEXT } from "../tdx/f10/presets/registry.js";
import { buildSuccessResult } from "../tdx/f10/result.js";
import { getStructuredRouteDocRows } from "../tdx/f10/routes/registry.js";

function buildTextSummary(result) {
	return `${result.ok ? `tdx_api_data 请求成功 | mode=${result.mode} | entry=${result.entry} | status=${result.response?.status} | elapsed=${result.elapsedMs}ms` : `tdx_api_data 请求失败 | mode=${result.mode} | entry=${result.entry ?? "-"} | ${result.error?.message ?? "未知错误"}`}\n\n${result.response?.transformed?.summary ? `转换摘要: ${result.response.transformed.summary}\n\n` : ""}${JSON.stringify(result, null, 2)}`;
}

export function executeTdxApiDataTool(context) {
	return async (params, { signal } = {}) => {
		const { logger } = context;
		logger?.info(`tdx-finance: start tdx_api_data request - mode=${params.mode ?? "auto"}`);
		let normalizedParams = params;
		let request;
		try {
			normalizedParams = normalizeTdxApiDataToolParams(params);
			request = buildResolvedRequest(normalizedParams);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			logger?.warn(`tdx-finance: tdx_api_data validation failed - ${message}`);
			return jsonResult(createValidationError(params.mode ?? "auto", message));
		}
		let auth;
		try {
			auth = resolveAuthHeaders(normalizedParams.auth ?? { mode: "tdx" }, context.tdxApiToken);
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			logger?.warn(`tdx-finance: tdx_api_data auth failed - ${message}`);
			return jsonResult({
				ok: false,
				toolName: "tdx_api_data",
				mode: request.mode,
				entry: request.entry,
				request: {
					normalized: request.normalizedRequest,
					body: request.requestBody,
					auth: { mode: normalizedParams.auth?.mode ?? "tdx" },
					responseTransform: normalizedParams.responseTransform
				},
				error: {
					kind: "auth",
					message
				}
			});
		}
		const endpoint = resolveEndpoint(context, normalizedParams);
		const timeoutMs = typeof normalizedParams.timeoutMs === "number" && Number.isFinite(normalizedParams.timeoutMs) ? Math.max(1e3, Math.trunc(normalizedParams.timeoutMs)) : DEFAULT_TIMEOUT_MS;
		try {
			const result = await postInternalApi({
				endpoint,
				request,
				auth,
				tdxApiToken: context.tdxApiToken,
				timeoutMs,
				signal,
				logger
			});
			const structured = buildSuccessResult({
				request,
				endpoint,
				auth,
				responseTransform: normalizedParams.responseTransform,
				elapsedMs: result.elapsedMs,
				response: result.response
			});
			if (structured.ok) logger?.info(`tdx-finance: tdx_api_data request succeeded - entry=${request.entry}, elapsed=${result.elapsedMs}ms`);
			else logger?.warn(`tdx-finance: tdx_api_data request returned non-ok response - entry=${request.entry}, status=${result.response.status}`);
			return {
				content: [{
					type: "text",
					text: buildTextSummary(structured)
				}],
				details: structured
			};
		} catch (error) {
			const message = error instanceof Error ? error.message : String(error);
			logger?.error(`tdx-finance: tdx_api_data request failed - ${message}`);
			return jsonResult({
				ok: false,
				toolName: "tdx_api_data",
				mode: request.mode,
				entry: request.entry,
				endpoint,
				request: {
					normalized: request.normalizedRequest,
					body: request.requestBody,
					auth: auth.summary,
					responseTransform: normalizedParams.responseTransform
				},
				error: {
					kind: "network",
					message
				}
			});
		}
	};
}

const InferenceModeLiteralSchemas = [
	Type.Literal("code-only"),
	Type.Literal("code-fixed-tag"),
	Type.Literal("fixed-tag-code"),
	Type.Literal("code-fixed-tag-extra"),
	Type.Literal("code-fixed-tag-date-three-extras"),
	Type.Literal("code-extra"),
	Type.Literal("code-two-extras"),
	Type.Literal("fixed-tag-code-extra"),
	Type.Literal("branch-code-time"),
	Type.Literal("query-type-target-stock"),
	Type.Literal("industry-title"),
	Type.Literal("industry-code"),
	Type.Literal("code-date-range-page"),
	Type.Literal("code-fixed-tag-report-cursor-page"),
	Type.Literal("code-sort-report-type-click-page"),
	Type.Literal("query-key-code-flag"),
	Type.Literal("query-key-code-extra")
];

const StructuredRouteInferenceSchema = Type.Object({
	entry: Type.String({ description: "上游 Entry 名称。对于已纳入映射的接口，可仅传 entry 与判别参数自动推导 mode/preset。" }),
	mode: Type.Optional(Type.Union([...InferenceModeLiteralSchemas], { description: "可选显式 mode。若 entry 命中已知结构化路由，将以自动推导结果为准。" })),
	code: Type.Optional(Type.String({ description: "证券代码或主体代码。" })),
	fixedTag: Type.Optional(Type.String({ description: "常见判别参数之一，用于区分同一 entry 下的业务子类型。" })),
	extra: Type.Optional(ApiPrimitiveSchema),
	extraOne: Type.Optional(ApiPrimitiveSchema),
	extraTwo: Type.Optional(ApiPrimitiveSchema),
	branch: Type.Optional(Type.String({ description: "常见判别参数之一，用于区分同一 entry 下的分支编号。" })),
	timeType: Type.Optional(Type.String()),
	queryType: Type.Optional(Type.String({ description: "常见判别参数之一，用于区分同一 entry 下的查询类型。" })),
	targetCode: Type.Optional(Type.String()),
	stockCode: Type.Optional(Type.String()),
	industryCode: Type.Optional(Type.String()),
	title: Type.Optional(Type.String()),
	beginDate: Type.Optional(Type.String()),
	endDate: Type.Optional(Type.String()),
	clickIndex: Type.Optional(Type.Union([Type.String(), Type.Number()])),
	pageNo: Type.Optional(Type.Union([Type.String(), Type.Number()])),
	pageSize: Type.Optional(Type.Union([Type.String(), Type.Number()])),
	reportDate: Type.Optional(Type.String()),
	cursor: Type.Optional(Type.Union([Type.String(), Type.Number()])),
	sortType: Type.Optional(Type.String()),
	typeValue: Type.Optional(Type.Union([Type.String(), Type.Number()])),
	queryKey: Type.Optional(Type.String({ description: "常见判别参数之一，用于区分同一 entry 下的查询模板键。" })),
	compareFlag: Type.Optional(Type.String()),
	date: Type.Optional(Type.String()),
	...CommonOptionProperties
}, { additionalProperties: false });

export const TdxApiDataToolSchema = Type.Union([StructuredRouteInferenceSchema, ...MODE_SCHEMAS], { description: "统一内部金融 API 参数 schema。优先使用 entry + 判别参数自动推导 mode/preset；只有内置模板不适用时才退回显式 mode 或 raw。" });

export const TDX_API_DATA_TOOL_DESCRIPTION = `
统一内部金融 API 调用工具。
用于调用遵循 \`POST { Params: [...] }\` 加 \`?Entry=...\` 约定的 TDX/TQLEX 内部接口。

## 适用场景

- 已知上游 Entry 名称，希望统一通过 1 个工具调用结构化金融接口
- 需要由工具负责 HTTP 请求、认证、超时、HTTP 错误和结构化返回
- 需要对已纳入映射的接口自动推导 \`mode\` 与内置 \`preset\`
- 需要在显式传入 \`responseTransform\` 时保留调用方指定行为

## 自动推导规则

- 对已纳入映射的结构化接口，优先使用 \`entry + 判别参数\` 自动推导 \`mode\` 与默认 \`preset\`
- 判别参数是文档术语，不新增统一字段；实际仍使用 \`fixedTag\`、\`branch\`、\`queryType\`、\`queryKey\` 等现有参数
- 若显式传了错误的非 \`raw\` \`mode\`，命中已知结构化路由时会以自动推导结果为准
- 若显式传了 \`responseTransform.kind="preset"\` 或 \`responseTransform.kind="result-sets"\`，工具会保留调用方指定值，不自动覆盖
- 若 \`entry\` 未纳入自动推导规则，则需要显式传 \`mode\`

## 内置参数模板

| mode | Params 形态 |
|------|--------------|
| raw | 直接透传 params |
| code-only | \`[code]\` |
| code-fixed-tag | \`[code, fixedTag]\` |
| fixed-tag-code | \`[fixedTag, code]\` |
| code-fixed-tag-extra | \`[code, fixedTag, extra]\` |
| code-fixed-tag-date-three-extras | \`[code, fixedTag, date, extraOne, extraTwo, extraThree]\` |
| code-extra | \`[code, extra]\` |
| code-two-extras | \`[code, extraOne, extraTwo]\` |
| fixed-tag-code-extra | \`[fixedTag, code, extra]\` |
| fixed-tag-code-two-extras | \`[fixedTag, code, extraOne, extraTwo]\` |
| fixed-tag-code-three-extras | \`[fixedTag, code, extraOne, extraTwo, extraThree]\` |
| branch-code-time | \`[branch, code, timeType]\` |
| query-type-target-stock | \`[queryType, targetCode, stockCode]\` |
| industry-code | \`[industryCode]\` |
| industry-title | \`[industryCode, title]\` |
| code-date-range-page | \`[code, fixedTag, beginDate, endDate, clickIndex, pageNo, pageSize]\` |
| code-fixed-tag-report-cursor-page | \`[code, fixedTag, '', reportDate, cursor, pageNo, pageSize]\` |
| code-sort-report-type-click-page | \`[code, sortType, reportDate, typeValue, clickIndex, pageNo, pageSize]\` |
| query-key-code-flag | \`[queryKey, code, compareFlag]\` |
| query-key-code-extra | \`[queryKey, code, extra]\` |

## 已纳入自动推导的结构化路由

| entry | 判别参数 | 推导 mode | 默认 preset | 说明 |
|------|------|------|------|------|
${getStructuredRouteDocRows().map((row) => `| \`${row.entry}\` | \`${row.selector}\` | \`${row.mode}\` | \`${row.preset}\` | ${row.description} |`).join("\n")}

## 返回结果转换

- 不传 \`responseTransform\` 且命中已知结构化路由时，工具会自动补齐默认 \`preset\`
- 不传 \`responseTransform\` 且未命中自动推导规则时，工具返回原始响应，放在 \`response.data\`
- 传 \`responseTransform\` 且转换成功时，工具只返回 \`response.transformed\`，不再附带原始 \`response.data\`
- 传 \`responseTransform\` 但未产出转换结果时，工具仍按原样返回 \`response.data\`
- \`responseTransform\` 优先直接传 JSON 对象；如果误传了字符串化后的 \`"{\\"kind\\":\\"preset\\",...}"\`，工具也会自动解析
- 当前内置 preset 支持 ${BUILTIN_PRESET_LIST_TEXT}
- 也支持通过 \`kind="result-sets"\` 自定义 \`fieldMap\`、\`headers\`、\`layout\`

## 使用示例

### 自动推导写法

\`\`\`bash
${[
	"tdx_api_data entry=\"TdxSharePCCW.tdxf10_gg_ybpj\" code=\"000001\" fixedTag=\"yzyq\"",
	"tdx_api_data entry=\"TdxSharePCCW.tdxf10_gg_gsgk\" fixedTag=\"0\" code=\"000001\"",
	"tdx_api_data entry=\"TdxSharePCCW.tdxf10_gg_gdyj\" code=\"000001\" fixedTag=\"gdrs\" pageNo=\"1\" pageSize=\"20\"",
	"tdx_api_data entry=\"TdxSharePCCW.skef10_bk_cpbd_jczl\" branch=\"003\" code=\"880976\" timeType=\"1m\"",
	"tdx_api_data entry=\"TdxSharePCCW.skef10_hy_hydw_gzsppm\" queryType=\"01\" targetCode=\"881430\" stockCode=\"301073\""
].join("\n")}
\`\`\`

### 显式覆盖默认转换

\`\`\`bash
tdx_api_data entry="TdxSharePCCW.tdxf10_gg_rdtc" code="000001" fixedTag="zttzbkz" responseTransform={"kind":"preset","preset":"hot_topic_board_family"}
tdx_api_data mode="raw" entry="TdxShareCW.skef10_bk_cpbd_jczl" params=["001","880976",""]
\`\`\`
`;
