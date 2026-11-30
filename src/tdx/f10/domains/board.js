import { formatCompactDate, getFirstRowValue, nonEmptyParts } from "./shared.js";

const BOARD_CPBD_BASIC_INFO_FIELDS = {
	N001: "总市值",
	N002: "总股本",
	N003: "净资产收益率",
	N004: "资产负债率",
	N005: "每股收益",
	N006: "每股净资产",
	N007: "市盈率",
	N008: "市净率",
	N009: "领涨股",
	N010: "成份股数量",
	N011: "指数计算方法",
	N012: "报告总股本"
};

const BOARD_CPBD_DETAIL_FIELDS = {
	N012: "创建日期",
	N013: "板块分类",
	N014: "板块解读",
	N002: "证券代码",
	N003: "证券名称",
	N004: "关联评分",
	N005: "关联说明"
};

const BOARD_CPBD_DETAIL_ASSET_FIELDS = {
	N001: "板块代码",
	N002: "板块图标"
};

const BOARD_CPBD_STAGE_RETURN_FIELDS = {
	N001: "日期",
	N002: "板块涨幅",
	N003: "上证涨幅",
	N004: "板块排名",
	N005: "板块数量",
	N006: "板块类型",
	N007: "更新时间"
};

const BOARD_CPBD_MARKET_STATS_FIELDS = {
	N001: "交易日期",
	N002: "收盘价",
	N003: "成交额",
	N004: "上涨家数",
	N005: "下跌家数",
	N006: "5日涨幅",
	N007: "10日涨幅",
	N008: "20日涨幅",
	N009: "30日涨幅",
	N010: "1年涨幅"
};

export const BOARD_CPBD_BASIC_INFO_RESULT_SET_SPECS = [{
	name: "basic_info",
	index: 0,
	fieldMap: BOARD_CPBD_BASIC_INFO_FIELDS,
	layout: "record"
}];

export const BOARD_CPBD_DETAIL_RESULT_SET_SPECS = [{
	name: "board_detail",
	index: 0,
	fieldMap: BOARD_CPBD_DETAIL_FIELDS,
	headers: [
		"创建日期",
		"板块分类",
		"板块解读",
		"证券代码",
		"证券名称",
		"关联评分",
		"关联说明"
	],
	layout: "table",
	maxRows: 20
}, {
	name: "board_asset",
	index: 1,
	fieldMap: BOARD_CPBD_DETAIL_ASSET_FIELDS,
	layout: "record"
}];

export const BOARD_CPBD_STAGE_RETURN_RESULT_SET_SPECS = [{
	name: "stage_return",
	index: 0,
	fieldMap: BOARD_CPBD_STAGE_RETURN_FIELDS,
	headers: [
		"日期",
		"板块涨幅",
		"上证涨幅",
		"板块排名",
		"板块数量",
		"板块类型",
		"更新时间"
	],
	layout: "table",
	maxRows: 20
}];

export const BOARD_CPBD_MARKET_STATS_RESULT_SET_SPECS = [{
	name: "market_stats",
	index: 0,
	fieldMap: BOARD_CPBD_MARKET_STATS_FIELDS,
	headers: [
		"交易日期",
		"收盘价",
		"成交额",
		"上涨家数",
		"下跌家数",
		"5日涨幅",
		"10日涨幅",
		"20日涨幅",
		"30日涨幅",
		"1年涨幅"
	],
	layout: "table",
	maxRows: 20
}];

export function buildBoardCpbdBasicInfoSummary(tables) {
	const leadingStock = String(getFirstRowValue(tables[0], "leadingStock") ?? "").trim();
	const componentCount = String(getFirstRowValue(tables[0], "componentCount") ?? "").trim();
	const pe = String(getFirstRowValue(tables[0], "pe") ?? "").trim();
	const pb = String(getFirstRowValue(tables[0], "pb") ?? "").trim();
	const parts = nonEmptyParts([
		leadingStock ? `领涨股 ${leadingStock}` : void 0,
		componentCount ? `成份股 ${componentCount} 只` : void 0,
		pe ? `PE ${pe}` : void 0,
		pb ? `PB ${pb}` : void 0
	]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildBoardCpbdDetailSummary(tables) {
	const boardCategory = String(getFirstRowValue(tables[0], "boardCategory") ?? "").trim();
	const createdDate = String(getFirstRowValue(tables[0], "createdDate") ?? "").trim();
	const relatedRows = tables[0]?.rows.length ?? 0;
	const parts = nonEmptyParts([
		boardCategory || void 0,
		createdDate ? `创建于 ${String(formatCompactDate(createdDate))}` : void 0,
		relatedRows > 0 ? `关联证券 ${relatedRows} 条` : void 0
	]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildBoardCpbdStageReturnSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestUpdatedAt = String(getFirstRowValue(tables[0], "updatedAt") ?? getFirstRowValue(tables[0], "date") ?? "").trim();
	const parts = nonEmptyParts([latestUpdatedAt ? `最新 ${String(formatCompactDate(latestUpdatedAt))}` : void 0, rowCount > 0 ? `阶段记录 ${rowCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildBoardCpbdMarketStatsSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestTradeDate = String(getFirstRowValue(tables[0], "tradeDate") ?? "").trim();
	const parts = nonEmptyParts([latestTradeDate ? `最新交易日 ${String(formatCompactDate(latestTradeDate))}` : void 0, rowCount > 0 ? `统计记录 ${rowCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}
