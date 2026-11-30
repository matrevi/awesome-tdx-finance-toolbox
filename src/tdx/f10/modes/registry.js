import { ensureRequiredString } from "../core/errors.js";
import {
	branchCodeTimeMode,
	codeDateRangePageMode,
	codeExtraMode,
	codeFixedTagDateThreeExtrasMode,
	codeFixedTagExtraMode,
	codeFixedTagMode,
	codeFixedTagReportCursorPageMode,
	codeOnlyMode,
	codeSortReportTypeClickPageMode,
	codeTwoExtrasMode,
	fixedTagCodeExtraMode,
	fixedTagCodeMode,
	fixedTagCodeThreeExtrasMode,
	fixedTagCodeTwoExtrasMode,
	industryCodeMode,
	industryTitleMode,
	queryKeyCodeExtraMode,
	queryKeyCodeFlagMode,
	queryTypeTargetStockMode,
	rawMode
} from "./builders.js";

const MODE_REGISTRY = {
	raw: rawMode,
	"code-only": codeOnlyMode,
	"code-fixed-tag": codeFixedTagMode,
	"fixed-tag-code": fixedTagCodeMode,
	"code-fixed-tag-extra": codeFixedTagExtraMode,
	"code-fixed-tag-date-three-extras": codeFixedTagDateThreeExtrasMode,
	"code-extra": codeExtraMode,
	"code-two-extras": codeTwoExtrasMode,
	"fixed-tag-code-extra": fixedTagCodeExtraMode,
	"fixed-tag-code-two-extras": fixedTagCodeTwoExtrasMode,
	"fixed-tag-code-three-extras": fixedTagCodeThreeExtrasMode,
	"branch-code-time": branchCodeTimeMode,
	"query-type-target-stock": queryTypeTargetStockMode,
	"industry-title": industryTitleMode,
	"industry-code": industryCodeMode,
	"code-date-range-page": codeDateRangePageMode,
	"code-fixed-tag-report-cursor-page": codeFixedTagReportCursorPageMode,
	"code-sort-report-type-click-page": codeSortReportTypeClickPageMode,
	"query-key-code-flag": queryKeyCodeFlagMode,
	"query-key-code-extra": queryKeyCodeExtraMode
};

export const MODE_SCHEMAS = Object.values(MODE_REGISTRY).map((definition) => definition.schema);

export function buildResolvedRequest(params) {
	const entry = ensureRequiredString("entry", params.entry);
	const definition = MODE_REGISTRY[params.mode];
	if (!definition) throw new Error(`不支持的 mode：${params.mode}`);
	return definition.buildRequest(params, entry);
}
