import { asOptionalString, isResultSet, isResultSetResponse } from "../core/utils.js";
import {
	formatCompactDate,
	getFirstRowValue,
	mapResultRow,
	mapSelectedRowPreserveUnknown,
	nonEmptyParts,
	readRawCacheInfo,
	resultSetToRows
} from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

function buildInstitutionalHoldingSummarySummary(tables, request) {
	const latestPeriod = String(getFirstRowValue(tables[0], "报告期") ?? "").trim();
	const institutionCount = getFirstRowValue(tables[0], "机构家数");
	const holdingRatio = getFirstRowValue(tables[0], "持仓比例(%)");
	const floatRatio = getFirstRowValue(tables[0], "占流通股比例(%)");
	const parts = nonEmptyParts([
		latestPeriod ? `最新报告期 ${latestPeriod}` : void 0,
		institutionCount !== void 0 ? `机构家数 ${String(institutionCount)}` : void 0,
		holdingRatio !== void 0 ? `持仓比例 ${String(holdingRatio)}%` : void 0,
		floatRatio !== void 0 ? `占流通股 ${String(floatRatio)}%` : void 0
	]);
	return `${request.code} 机构持股汇总${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildInstitutionalHoldingDatesSummary(tables, request) {
	const latestPeriod = String(getFirstRowValue(tables[0], "报告期") ?? "").trim();
	const rowCount = tables[0]?.rows.length ?? 0;
	const parts = nonEmptyParts([rowCount > 0 ? `${rowCount} 个可用报告期` : void 0, latestPeriod ? `最新 ${latestPeriod}` : void 0]);
	return `${request.code} 机构持股可用日期${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildInstitutionalHoldingOverviewSummary(tables, request) {
	const reportDate = request.reportDate ? String(formatCompactDate(request.reportDate)) : "";
	const rowCount = tables[0]?.rows.length ?? 0;
	const topType = String(getFirstRowValue(tables[0], "机构类型") ?? "").trim();
	const topCount = getFirstRowValue(tables[0], "持股家数");
	const parts = nonEmptyParts([
		reportDate ? `报告期 ${reportDate}` : void 0,
		rowCount > 0 ? `${rowCount} 类机构` : void 0,
		topType ? `首行机构类型 ${topType}` : void 0,
		topCount !== void 0 ? `持股家数 ${String(topCount)}` : void 0
	]);
	return `${request.code} 机构持股整体${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildInstitutionalHoldingDetailSummary(tables, request) {
	const reportDate = request.reportDate ? String(formatCompactDate(request.reportDate)) : "";
	const detailRows = tables[0]?.rows.length ?? 0;
	const totalCount = getFirstRowValue(tables[2], "总条数");
	const firstHolder = String(getFirstRowValue(tables[0], "机构名称") ?? "").trim();
	const parts = nonEmptyParts([
		reportDate ? `报告期 ${reportDate}` : void 0,
		detailRows > 0 ? `当前页 ${detailRows} 条` : void 0,
		totalCount !== void 0 ? `总条数 ${String(totalCount)}` : void 0,
		firstHolder ? `首条机构 ${firstHolder}` : void 0
	]);
	return `${request.code} 机构持股明细${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildNorthboundFundsSummary(tables, request) {
	const dateLabel = request.date ? String(formatCompactDate(request.date)) : String(getFirstRowValue(tables[0], "日期") ?? "").trim();
	const holdingAmount = getFirstRowValue(tables[0], "北向持股数量");
	const floatRatio = getFirstRowValue(tables[0], "占流通境内上市普通股比例(%)");
	const rowCount = tables[0]?.rows.length ?? 0;
	const parts = nonEmptyParts([
		dateLabel ? `日期 ${dateLabel}` : void 0,
		holdingAmount !== void 0 ? `持股数量 ${String(holdingAmount)}` : void 0,
		floatRatio !== void 0 ? `占流通境内上市普通股 ${String(floatRatio)}%` : void 0,
		rowCount > 0 ? `${rowCount} 条记录` : void 0
	]);
	return `${request.code} 北向资金${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildInstitutionalHoldingPriceCompareSummary(tables, request) {
	const fundPeriod = String(getFirstRowValue(tables[0], "报告期") ?? "").trim();
	const fundRatio = getFirstRowValue(tables[0], "基金持仓比例(%)");
	const nonFundPeriod = String(getFirstRowValue(tables[1], "报告期") ?? "").trim();
	const nonFundRatio = getFirstRowValue(tables[1], "非基金持仓比例(%)");
	const price = getFirstRowValue(tables[0], "股价(元)") ?? getFirstRowValue(tables[1], "股价(元)");
	const parts = nonEmptyParts([
		fundPeriod ? `基金最新 ${fundPeriod}${fundRatio !== void 0 ? ` / ${String(fundRatio)}%` : ""}` : void 0,
		nonFundPeriod ? `非基金最新 ${nonFundPeriod}${nonFundRatio !== void 0 ? ` / ${String(nonFundRatio)}%` : ""}` : void 0,
		price !== void 0 ? `股价 ${String(price)} 元` : void 0
	]);
	return `${request.code} 机构持仓与股价对比${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

const INSTITUTIONAL_HOLDING_SUMMARY_FIELDS = {
	T002: "报告期",
	T003: "机构家数",
	T004: "机构家数变化",
	T005: "累计持股数量",
	T006: "累计持股市值",
	T007: "持仓比例(%)",
	T008: "持仓比例变动(%)",
	T010: "占流通股比例(%)",
	T014: "占流通股比例变动(%)"
};

const INSTITUTIONAL_HOLDING_DATES_FIELDS = { T002: "报告期" };

const INSTITUTIONAL_HOLDING_OVERVIEW_FIELDS = {
	sT012: "机构类型",
	T012: "机构类型代码",
	T003: "持股家数",
	T005: "持股数量(万股)",
	T008: "占流通股比例(%)"
};

const INSTITUTIONAL_HOLDING_DETAIL_FIELDS = {
	T003: "机构名称",
	T011: "机构类型",
	T004: "持股数量",
	T005: "持股变动",
	T006: "持仓市值",
	T008: "占流通股比例(%)"
};

const INSTITUTIONAL_HOLDING_DETAIL_PAGE_FIELDS = {
	page: "页码",
	rq: "报告期"
};

const INSTITUTIONAL_HOLDING_DETAIL_SUMMARY_FIELDS = { count: "总条数" };

const NORTHBOUND_FUNDS_FIELDS = {
	N001: "日期",
	N002: "北向持股数量",
	N003: "北向持股市值",
	N004: "占总股本比例(%)",
	N005: "占流通境内上市普通股比例(%)",
	N006: "持股变动"
};

const FUND_HOLDING_PRICE_COMPARE_FIELDS = {
	N001: "报告期",
	N002: "基金持仓比例(%)",
	N003: "股价(元)"
};

const NON_FUND_HOLDING_PRICE_COMPARE_FIELDS = {
	N001: "报告期",
	N002: "非基金持仓比例(%)",
	N003: "股价(元)"
};

export const INSTITUTIONAL_HOLDING_SUMMARY_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "机构持股汇总",
			fieldMap: INSTITUTIONAL_HOLDING_SUMMARY_FIELDS,
			headers: [
				"报告期",
				"机构家数",
				"机构家数变化",
				"累计持股数量",
				"累计持股市值",
				"持仓比例(%)",
				"持仓比例变动(%)",
				"占流通股比例(%)",
				"占流通股比例变动(%)"
			],
			layout: "table",
			maxRows: 20
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildInstitutionalHoldingSummarySummary(tables, request);
	}
};

export const INSTITUTIONAL_HOLDING_DATES_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "可用报告期",
			fieldMap: INSTITUTIONAL_HOLDING_DATES_FIELDS,
			headers: ["报告期"],
			layout: "table",
			maxRows: 50
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildInstitutionalHoldingDatesSummary(tables, request);
	}
};

export const INSTITUTIONAL_HOLDING_OVERVIEW_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "机构持股整体",
			fieldMap: INSTITUTIONAL_HOLDING_OVERVIEW_FIELDS,
			headers: [
				"机构类型",
				"持股家数",
				"持股数量(万股)",
				"占流通股比例(%)",
				"机构类型代码"
			],
			layout: "table",
			maxRows: 20
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildInstitutionalHoldingOverviewSummary(tables, request);
	}
};

export const INSTITUTIONAL_HOLDING_DETAIL_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "机构持股明细",
			fieldMap: INSTITUTIONAL_HOLDING_DETAIL_FIELDS,
			headers: [
				"机构名称",
				"机构类型",
				"持股数量",
				"持股变动",
				"持仓市值",
				"占流通股比例(%)"
			],
			layout: "table",
			maxRows: 30
		};
		if (fallbackIndex === 1 || key === "table1") return {
			name: "分页信息",
			fieldMap: INSTITUTIONAL_HOLDING_DETAIL_PAGE_FIELDS,
			layout: "record"
		};
		if (fallbackIndex === 2 || key === "table2") return {
			name: "汇总信息",
			fieldMap: INSTITUTIONAL_HOLDING_DETAIL_SUMMARY_FIELDS,
			layout: "record"
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildInstitutionalHoldingDetailSummary(tables, request);
	}
};

export const NORTHBOUND_FUNDS_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "北向资金",
			fieldMap: NORTHBOUND_FUNDS_FIELDS,
			headers: [
				"日期",
				"北向持股数量",
				"北向持股市值",
				"占总股本比例(%)",
				"占流通境内上市普通股比例(%)",
				"持股变动"
			],
			layout: "table",
			maxRows: 20
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildNorthboundFundsSummary(tables, request);
	}
};

export const INSTITUTIONAL_HOLDING_PRICE_COMPARE_SPEC = {
	getResultSetSpec(resultSetKey, fallbackIndex) {
		const key = resultSetKey || `table${fallbackIndex}`;
		if (fallbackIndex === 0 || key === "table0") return {
			name: "基金持仓与股价对比",
			fieldMap: FUND_HOLDING_PRICE_COMPARE_FIELDS,
			headers: [
				"报告期",
				"基金持仓比例(%)",
				"股价(元)"
			],
			layout: "table",
			maxRows: 20
		};
		if (fallbackIndex === 1 || key === "table1") return {
			name: "非基金持仓与股价对比",
			fieldMap: NON_FUND_HOLDING_PRICE_COMPARE_FIELDS,
			headers: [
				"报告期",
				"非基金持仓比例(%)",
				"股价(元)"
			],
			layout: "table",
			maxRows: 20
		};
		return {
			name: key,
			layout: "table"
		};
	},
	buildSummary(tables, request) {
		return buildInstitutionalHoldingPriceCompareSummary(tables, request);
	}
};

function parseMainPositionResultSets(rawData, specGetter) {
	const tables = [];
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	if (!isResultSetResponse(rawData) || !Array.isArray(rawData.ResultSets)) return {
		tables,
		hitCache,
		errorCode
	};
	rawData.ResultSets.forEach((resultSet, index) => {
		if (!isResultSet(resultSet)) return;
		const spec = specGetter(resultSet.ResultSetKey || "", index);
		tables.push({
			name: spec.name,
			rows: resultSetToRows(resultSet).map((row) => spec.fieldMap ? mapSelectedRowPreserveUnknown(row, spec.fieldMap) : mapResultRow(row)),
			headers: spec.headers,
			layout: spec.layout,
			maxRows: spec.maxRows
		});
	});
	return {
		tables,
		hitCache,
		errorCode
	};
}

export function createMainPositionPresetTransform(preset, getSpec, buildRequestParams) {
	return (rawData, request) => {
		const code = asOptionalString(String(request.code ?? "")) ?? "";
		const spec = getSpec();
		const { tables, hitCache, errorCode } = parseMainPositionResultSets(rawData, spec.getResultSetSpec);
		return buildTransformedFromParsed(preset, {
			summary: spec.buildSummary(tables, buildRequestParams(request, code)),
			tables,
			hitCache,
			errorCode
		});
	};
}
