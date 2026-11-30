import { Type } from "@sinclair/typebox";
import { ensureRequiredString } from "../core/errors.js";
import { asNonNegativeIntegerString, asOptionalString, normalizeDate } from "../core/utils.js";
import { ApiPrimitiveSchema, CommonOptionProperties, buildResolvedModeRequest } from "./common.js";
import { defineMode } from "./types.js";

export const rawMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("raw", { description: "直接传 entry 和 params。内置模板都不适用时使用。" }),
		entry: Type.String({ description: "上游 Entry 名称，例如 TdxShareCW.skef10_hy_zxdt_hyzysj。" }),
		params: Type.Array(ApiPrimitiveSchema, { description: "按上游接口要求的顺序传入 Params 数组。" }),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const paramsArray = Array.isArray(params.params) ? params.params : [];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, { params: paramsArray });
	}
});

export const codeOnlyMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-only", { description: "将 Params 组装为 [code]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "字符串型代码，例如证券代码、板块代码、行业代码。" }),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const paramsArray = [code];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, { code });
	}
});

export const codeFixedTagMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-fixed-tag", { description: "将 Params 组装为 [code, fixedTag]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		fixedTag: Type.String({ description: "上游固定标识，例如 yzyq、gsgy。" }),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const paramsArray = [code, fixedTag];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			fixedTag
		});
	}
});

export const fixedTagCodeMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("fixed-tag-code", { description: "Params 组装为 [fixedTag, code]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const code = ensureRequiredString("code", params.code);
		const paramsArray = [fixedTag, code];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			fixedTag,
			code
		});
	}
});

export const codeFixedTagExtraMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-fixed-tag-extra", { description: "将 Params 组装为 [code, fixedTag, extra]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		extra: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const extra = params.extra ?? "";
		const paramsArray = [
			code,
			fixedTag,
			extra
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			fixedTag,
			extra
		});
	}
});

export const codeFixedTagDateThreeExtrasMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-fixed-tag-date-three-extras", { description: "将 Params 组装为 [code, fixedTag, date, extraOne, extraTwo, extraThree]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		date: Type.Optional(Type.String({ description: "日期参数，格式通常为 YYYYMMDD。" })),
		extraOne: Type.Optional(ApiPrimitiveSchema),
		extraTwo: Type.Optional(ApiPrimitiveSchema),
		extraThree: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const date = normalizeDate(params.date) ?? params.date ?? "";
		const extraOne = params.extraOne ?? "0";
		const extraTwo = params.extraTwo ?? "0";
		const extraThree = params.extraThree ?? "0";
		const paramsArray = [
			code,
			fixedTag,
			date,
			extraOne,
			extraTwo,
			extraThree
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			fixedTag,
			date,
			extraOne,
			extraTwo,
			extraThree
		});
	}
});

export const codeExtraMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-extra", { description: "Params 组装为 [code, extra]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		extra: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const extra = params.extra ?? "";
		const paramsArray = [code, extra];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			extra
		});
	}
});

export const codeTwoExtrasMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-two-extras", { description: "Params 组装为 [code, extraOne, extraTwo]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		extraOne: Type.Optional(ApiPrimitiveSchema),
		extraTwo: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const extraOne = params.extraOne ?? "";
		const extraTwo = params.extraTwo ?? "";
		const paramsArray = [
			code,
			extraOne,
			extraTwo
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			extraOne,
			extraTwo
		});
	}
});

export const fixedTagCodeExtraMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("fixed-tag-code-extra", { description: "将 Params 组装为 [fixedTag, code, extra]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		extra: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const code = ensureRequiredString("code", params.code);
		const extra = params.extra ?? "";
		const paramsArray = [
			fixedTag,
			code,
			extra
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			fixedTag,
			code,
			extra
		});
	}
});

export const fixedTagCodeThreeExtrasMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("fixed-tag-code-three-extras", { description: "将 Params 组装为 [fixedTag, code, extraOne, extraTwo, extraThree]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		code: Type.Optional(Type.String({ description: "证券代码或主体代码。未提供时默认空字符串。" })),
		extraOne: Type.Optional(ApiPrimitiveSchema),
		extraTwo: Type.Optional(ApiPrimitiveSchema),
		extraThree: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const code = asOptionalString(params.code) ?? "";
		const extraOne = params.extraOne ?? "";
		const extraTwo = params.extraTwo ?? "";
		const extraThree = params.extraThree ?? "";
		const paramsArray = [
			fixedTag,
			code,
			extraOne,
			extraTwo,
			extraThree
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			fixedTag,
			code,
			extraOne,
			extraTwo,
			extraThree
		});
	}
});

export const fixedTagCodeTwoExtrasMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("fixed-tag-code-two-extras", { description: "将 Params 组装为 [fixedTag, code, extraOne, extraTwo]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		code: Type.Optional(Type.String({ description: "证券代码或主体代码。未提供时默认空字符串。" })),
		extraOne: Type.Optional(ApiPrimitiveSchema),
		extraTwo: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const code = asOptionalString(params.code) ?? "";
		const extraOne = params.extraOne ?? "";
		const extraTwo = params.extraTwo ?? "";
		const paramsArray = [
			fixedTag,
			code,
			extraOne,
			extraTwo
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			fixedTag,
			code,
			extraOne,
			extraTwo
		});
	}
});

export const branchCodeTimeMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("branch-code-time", { description: "将 Params 组装为 [branch, code, timeType]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		branch: Type.String({ description: "上游分支或子查询类型，例如 001、004。" }),
		code: Type.String({ description: "板块代码、证券代码或主体代码。" }),
		timeType: Type.Optional(Type.String({ description: "时间类型或第三参数。未提供时默认空字符串。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const branch = ensureRequiredString("branch", params.branch);
		const code = ensureRequiredString("code", params.code);
		const timeType = asOptionalString(params.timeType) ?? "";
		const paramsArray = [
			branch,
			code,
			timeType
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			branch,
			code,
			timeType
		});
	}
});

export const queryTypeTargetStockMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("query-type-target-stock", { description: "将 Params 组装为 [queryType, targetCode, stockCode]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		queryType: Type.String({ description: "查询类型，例如 01、02。" }),
		targetCode: Type.String({ description: "目标板块、行业或指数代码。" }),
		stockCode: Type.Optional(Type.String({ description: "可选个股代码。未提供时默认空字符串。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const queryType = ensureRequiredString("queryType", params.queryType);
		const targetCode = ensureRequiredString("targetCode", params.targetCode);
		const stockCode = asOptionalString(params.stockCode) ?? "";
		const paramsArray = [
			queryType,
			targetCode,
			stockCode
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			queryType,
			targetCode,
			stockCode
		});
	}
});

export const industryTitleMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("industry-title", { description: "将 Params 组装为 [industryCode, title]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		industryCode: Type.String({ description: "行业代码，例如 881430。" }),
		title: Type.Optional(Type.String({ description: "可选标题过滤词。未提供时默认空字符串。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const industryCode = ensureRequiredString("industryCode", params.industryCode);
		const title = asOptionalString(params.title) ?? "";
		const paramsArray = [industryCode, title];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			industryCode,
			title
		});
	}
});

export const industryCodeMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("industry-code", { description: "Params 组装为 [industryCode]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		industryCode: Type.String({ description: "行业代码，例如 881430。" }),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const industryCode = ensureRequiredString("industryCode", params.industryCode);
		const paramsArray = [industryCode];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, { industryCode });
	}
});

export const codeDateRangePageMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-date-range-page", { description: "将 Params 组装为 [code, fixedTag, beginDate, endDate, clickIndex, pageNo, pageSize]。日期会标准化为 YYYYMMDD。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		fixedTag: Type.Optional(Type.String({ description: "可选固定标识。未提供时默认空字符串。" })),
		beginDate: Type.Optional(Type.String({ description: "开始日期，支持 YYYYMMDD 或 YYYY-MM-DD。" })),
		endDate: Type.Optional(Type.String({ description: "结束日期，支持 YYYYMMDD 或 YYYY-MM-DD。" })),
		clickIndex: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "点击序号。未提供时默认 1。" })),
		pageNo: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "页码。未提供时默认 1。" })),
		pageSize: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "每页条数。未提供时默认 20。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const fixedTag = asOptionalString(params.fixedTag) ?? "";
		const beginDate = normalizeDate(params.beginDate) ?? "";
		const endDate = normalizeDate(params.endDate) ?? "";
		const clickIndex = asNonNegativeIntegerString(params.clickIndex, "1");
		const pageNo = asNonNegativeIntegerString(params.pageNo, "1");
		const pageSize = asNonNegativeIntegerString(params.pageSize, "20");
		const paramsArray = [
			code,
			fixedTag,
			beginDate,
			endDate,
			clickIndex,
			pageNo,
			pageSize
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			fixedTag,
			beginDate,
			endDate,
			clickIndex,
			pageNo,
			pageSize
		});
	}
});

export const codeFixedTagReportCursorPageMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-fixed-tag-report-cursor-page", { description: "Params 组装为 [code, fixedTag, '', reportDate, cursor, pageNo, pageSize]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		fixedTag: Type.String({ description: "上游固定标识。" }),
		reportDate: Type.Optional(Type.String({ description: "可选报告期日期，支持 YYYYMMDD 或 YYYY-MM-DD。" })),
		cursor: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "第五个参数，通常用于 clickIndex 或 firstEnter。" })),
		pageNo: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "页码，默认 1。" })),
		pageSize: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "每页条数，默认 20。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const fixedTag = ensureRequiredString("fixedTag", params.fixedTag);
		const reportDate = normalizeDate(params.reportDate) ?? "";
		const cursor = asNonNegativeIntegerString(params.cursor, "1");
		const pageNo = asNonNegativeIntegerString(params.pageNo, "1");
		const pageSize = asNonNegativeIntegerString(params.pageSize, "20");
		const paramsArray = [
			code,
			fixedTag,
			"",
			reportDate,
			cursor,
			pageNo,
			pageSize
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			fixedTag,
			reportDate,
			cursor,
			pageNo,
			pageSize
		});
	}
});

export const codeSortReportTypeClickPageMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("code-sort-report-type-click-page", { description: "Params 组装为 [code, sortType, reportDate, typeValue, clickIndex, pageNo, pageSize]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		sortType: Type.Optional(Type.String({ description: "排序类型或第二参数。" })),
		reportDate: Type.String({ description: "报告期日期，支持 YYYYMMDD 或 YYYY-MM-DD。" }),
		typeValue: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "第四个参数，通常用于机构类型。" })),
		clickIndex: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "点击序号，默认 1。" })),
		pageNo: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "页码，默认 1。" })),
		pageSize: Type.Optional(Type.Union([Type.String(), Type.Number()], { description: "每页条数，默认 20。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const code = ensureRequiredString("code", params.code);
		const sortType = asOptionalString(params.sortType) ?? "";
		const reportDate = ensureRequiredString("reportDate", normalizeDate(params.reportDate));
		const typeValue = asOptionalString(String(params.typeValue ?? "")) ?? "99";
		const clickIndex = asNonNegativeIntegerString(params.clickIndex, "1");
		const pageNo = asNonNegativeIntegerString(params.pageNo, "1");
		const pageSize = asNonNegativeIntegerString(params.pageSize, "20");
		const paramsArray = [
			code,
			sortType,
			reportDate,
			typeValue,
			clickIndex,
			pageNo,
			pageSize
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			code,
			sortType,
			reportDate,
			typeValue,
			clickIndex,
			pageNo,
			pageSize
		});
	}
});

export const queryKeyCodeFlagMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("query-key-code-flag", { description: "Params 组装为 [queryKey, code, compareFlag]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		queryKey: Type.String({ description: "查询键，例如 00101。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		compareFlag: Type.Optional(Type.String({ description: "对比标识，未提供时默认为空字符串。" })),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const queryKey = ensureRequiredString("queryKey", params.queryKey);
		const code = ensureRequiredString("code", params.code);
		const compareFlag = asOptionalString(params.compareFlag) ?? "";
		const paramsArray = [
			queryKey,
			code,
			compareFlag
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			queryKey,
			code,
			compareFlag
		});
	}
});

export const queryKeyCodeExtraMode = defineMode({
	schema: Type.Object({
		mode: Type.Literal("query-key-code-extra", { description: "Params 组装为 [queryKey, code, extra]。" }),
		entry: Type.String({ description: "上游 Entry 名称。" }),
		queryKey: Type.String({ description: "查询键，例如 00102。" }),
		code: Type.String({ description: "证券代码或主体代码。" }),
		extra: Type.Optional(ApiPrimitiveSchema),
		...CommonOptionProperties
	}, { additionalProperties: false }),
	buildRequest: (params, entry) => {
		const queryKey = ensureRequiredString("queryKey", params.queryKey);
		const code = ensureRequiredString("code", params.code);
		const extra = params.extra ?? "";
		const paramsArray = [
			queryKey,
			code,
			extra
		];
		return buildResolvedModeRequest(params.mode, entry, paramsArray, {
			queryKey,
			code,
			extra
		});
	}
});
