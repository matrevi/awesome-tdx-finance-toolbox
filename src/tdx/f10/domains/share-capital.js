import { asOptionalString } from "../core/utils.js";
import { getFirstRowValue, nonEmptyParts, parseSequentialResultTables } from "./shared.js";
import { buildTransformedFromParsed } from "../presets/helpers.js";

function buildShareCapitalStructureSummary(tables, code) {
	const latestChangeDate = String(getFirstRowValue(tables[1], "最新变动日期") ?? getFirstRowValue(tables[0], "变动日期") ?? "").trim();
	const rowCount = tables[0]?.rows.length ?? 0;
	const parts = nonEmptyParts([latestChangeDate ? `最新变动日期 ${latestChangeDate}` : void 0, rowCount > 0 ? `${rowCount} 条记录` : void 0]);
	return `${code} 股本构成${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildShareCapitalChangesSummary(tables, code) {
	const latestChangeDate = String(getFirstRowValue(tables[0], "变动日期") ?? "").trim();
	const reasonCount = tables[1]?.rows.length ?? 0;
	const rowCount = tables[0]?.rows.length ?? 0;
	const parts = nonEmptyParts([
		latestChangeDate ? `最近变动 ${latestChangeDate}` : void 0,
		rowCount > 0 ? `${rowCount} 条变动记录` : void 0,
		reasonCount > 0 ? `${reasonCount} 条原因说明` : void 0
	]);
	return `${code} 股本变动情况${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildRestrictedShareUnlocksSummary(tables, code) {
	const nearestUnlockDate = String(getFirstRowValue(tables[0], "解禁日") ?? "").trim();
	const rowCount = tables[0]?.rows.length ?? 0;
	const refDate = String(getFirstRowValue(tables[2], "日期") ?? "").trim();
	const parts = nonEmptyParts([
		nearestUnlockDate ? `最近解禁日 ${nearestUnlockDate}` : void 0,
		refDate ? `参考日期 ${refDate}` : void 0,
		rowCount > 0 ? `${rowCount} 条记录` : void 0
	]);
	return `${code} 限售解禁${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

function buildStockBuybackSummary(tables, code) {
	const latestNoticeDate = String(getFirstRowValue(tables[0], "最新公告日") ?? "").trim();
	const progress = String(getFirstRowValue(tables[0], "回购进度") ?? "").trim();
	const purpose = String(getFirstRowValue(tables[0], "回购用途") ?? "").trim();
	const parts = nonEmptyParts([
		latestNoticeDate ? `最新公告日 ${latestNoticeDate}` : void 0,
		progress ? `进度 ${progress}` : void 0,
		purpose ? `用途 ${purpose}` : void 0
	]);
	return `${code} 股票回购${parts.length > 0 ? ` - ${parts.join("，")}` : ""}`;
}

const SHARE_CAPITAL_STRUCTURE_FIELDS = {
	T002: "变动日期",
	T003: "总股本",
	T004: "实际流通境内上市普通股",
	T005: "流通受限股份",
	T009: "限售境内上市普通股",
	T010: "流通境内上市普通股",
	T011: "境内上市普通股合计",
	T013: "实际流通境内上市外资股",
	T014: "境内上市外资股合计",
	T016: "实际流通境外上市外资股",
	T017: "境外上市股份合计",
	T018: "其他",
	T019: "实际流通股份",
	T021: "未流通股份"
};

const SHARE_CAPITAL_STRUCTURE_META_FIELDS = { curd: "最新变动日期" };

const SHARE_CAPITAL_CHANGE_FIELDS = {
	T002: "变动日期",
	T003: "总股本",
	T004: "实际流通境内上市普通股",
	T005: "流通受限股份",
	T006: "总股本变动率(%)",
	T007: "实际流通境内上市普通股变动率(%)",
	T008: "变动原因编码"
};

const SHARE_CAPITAL_CHANGE_REASON_FIELDS = {
	T002: "变动原因编码",
	T003: "变动原因"
};

const RESTRICTED_SHARE_UNLOCK_FIELDS = {
	T003: "解禁日",
	T014: "成本价",
	T013: "限售股份上市日",
	T011: "公告日期",
	T012: "状态",
	cur: "当前日期",
	T006: "限售原因",
	T004: "解禁数量(万股)",
	T010: "总股本(万股)",
	price: "收盘价"
};

const RESTRICTED_SHARE_UNLOCK_ADJUSTMENT_FIELDS = {
	BqDate: "变迁日期",
	Sg: "送股&(比例)"
};

const RESTRICTED_SHARE_UNLOCK_META_FIELDS = { EndDate: "日期" };

const STOCK_BUYBACK_FIELDS = {
	N001: "最新公告日",
	N002: "回购进度",
	N003: "回购预案",
	N004: "董事会预案公告日",
	N005: "拟回购数量(股)",
	N006: "占总股本比例(%)",
	N007: "拟回购价格上限(元)",
	N008: "拟回购资金上限(元)",
	N009: "回购计划开始日",
	N010: "回购计划期满日",
	N011: "回购实施",
	N012: "已回购数量(股)",
	N013: "占拟回购数量比例(%)",
	N014: "占总股本比(%)",
	N015: "已回购金额(元)",
	N016: "占拟回购资金比例(%)",
	N017: "已回购成交最高价(元)",
	N018: "已回购成交最低价(元)",
	N019: "回购均价(元)",
	N020: "较最新收盘价涨跌幅(%)",
	N021: "回购用途",
	N022: "记录编号调整说明"
};

export const SHARE_CAPITAL_STRUCTURE_SPEC = {
	toolName: "share_capital_structure",
	fixedTag: "gbjg",
	resultSets: [{
		name: "股本构成",
		fieldMap: SHARE_CAPITAL_STRUCTURE_FIELDS,
		headers: [
			"变动日期",
			"总股本",
			"实际流通境内上市普通股",
			"流通受限股份",
			"限售境内上市普通股",
			"流通境内上市普通股",
			"境内上市普通股合计",
			"实际流通境内上市外资股",
			"境内上市外资股合计",
			"实际流通境外上市外资股",
			"境外上市股份合计",
			"其他",
			"实际流通股份",
			"未流通股份"
		],
		layout: "table",
		maxRows: 20
	}, {
		name: "最新变动日期",
		fieldMap: SHARE_CAPITAL_STRUCTURE_META_FIELDS,
		layout: "record"
	}],
	buildSummary: buildShareCapitalStructureSummary
};

export const SHARE_CAPITAL_CHANGES_SPEC = {
	toolName: "share_capital_changes",
	fixedTag: "gbbd",
	resultSets: [{
		name: "股本变动情况",
		fieldMap: SHARE_CAPITAL_CHANGE_FIELDS,
		headers: [
			"变动日期",
			"总股本",
			"实际流通境内上市普通股",
			"流通受限股份",
			"总股本变动率(%)",
			"实际流通境内上市普通股变动率(%)",
			"变动原因编码"
		],
		layout: "table",
		maxRows: 20
	}, {
		name: "变动原因说明",
		fieldMap: SHARE_CAPITAL_CHANGE_REASON_FIELDS,
		headers: ["变动原因编码", "变动原因"],
		layout: "table",
		maxRows: 20
	}],
	buildSummary: buildShareCapitalChangesSummary
};

export const RESTRICTED_SHARE_UNLOCKS_SPEC = {
	toolName: "restricted_share_unlocks",
	fixedTag: "xslt",
	resultSets: [
		{
			name: "限售解禁表",
			fieldMap: RESTRICTED_SHARE_UNLOCK_FIELDS,
			headers: [
				"解禁日",
				"成本价",
				"限售股份上市日",
				"公告日期",
				"状态",
				"当前日期",
				"限售原因",
				"解禁数量(万股)",
				"总股本(万股)",
				"收盘价"
			],
			layout: "table",
			maxRows: 20
		},
		{
			name: "变迁信息",
			fieldMap: RESTRICTED_SHARE_UNLOCK_ADJUSTMENT_FIELDS,
			headers: ["变迁日期", "送股&(比例)"],
			layout: "table",
			maxRows: 20
		},
		{
			name: "参考日期",
			fieldMap: RESTRICTED_SHARE_UNLOCK_META_FIELDS,
			layout: "record"
		}
	],
	buildSummary: buildRestrictedShareUnlocksSummary
};

export const STOCK_BUYBACK_SPEC = {
	toolName: "stock_buyback",
	fixedTag: "gphg",
	resultSets: [{
		name: "股票回购",
		fieldMap: STOCK_BUYBACK_FIELDS,
		layout: "record"
	}],
	buildSummary: buildStockBuybackSummary
};

function parseShareCapitalResult(rawData, toolSpec, params) {
	const parsed = parseSequentialResultTables(rawData, toolSpec.resultSets);
	if (!parsed) return null;
	return {
		toolName: toolSpec.toolName,
		code: params.code.trim(),
		fixedTag: toolSpec.fixedTag,
		summary: toolSpec.buildSummary(parsed.tables, params.code.trim()),
		tables: parsed.tables,
		hitCache: parsed.hitCache,
		errorCode: parsed.errorCode
	};
}

export function createShareCapitalPresetTransform(preset, getSpec) {
	return (rawData, request) => {
		const code = asOptionalString(String(request.code ?? "")) ?? "";
		return buildTransformedFromParsed(preset, parseShareCapitalResult(rawData, getSpec(), { code }));
	};
}
