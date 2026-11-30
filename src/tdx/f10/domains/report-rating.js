import { formatCompactDate, getFirstRowValue, nonEmptyParts } from "./shared.js";

export const REPORT_RATING_RESULT_SET_SPECS = [{
	name: "report_ratings",
	index: 0,
	fieldMap: {
		T001: "机构名称",
		T002: "行业评级",
		T003: "评级变化",
		T004: "报告日期",
		T005: "报告标题",
		T006: "评级变动",
		T007: "评级变化原因"
	},
	headers: [
		"机构名称",
		"行业评级",
		"评级变化",
		"报告日期",
		"报告标题",
		"评级变动",
		"评级变化原因"
	],
	layout: "table",
	maxRows: 20
}];

export function buildReportRatingSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestReportDate = String(getFirstRowValue(tables[0], "reportDate") ?? "").trim();
	const parts = nonEmptyParts([latestReportDate ? `最新 ${String(formatCompactDate(latestReportDate))}` : void 0, rowCount > 0 ? `研报 ${rowCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}
