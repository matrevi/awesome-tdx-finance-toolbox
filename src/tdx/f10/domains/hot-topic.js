import { getFirstRowValue, nonEmptyParts } from "./shared.js";

const HOT_TOPIC_INFO_OVERVIEW_FIELDS = {
	lmmc: "栏目名称",
	zynr: "内容"
};

const HOT_TOPIC_BOARD_FAMILY_FIELDS = {
	bflag: "分类",
	ztrq: "板块创建日期",
	ztmc: "板块名称",
	gld: "关联度",
	rxsj: "收录时间",
	ztnr: "内容",
	arec: "记录编号",
	id: "板块编号",
	sslb: "配置分类"
};

const HOT_TOPIC_THEME_LIBRARY_FIELDS = {
	bflag: "分类",
	ztrq: "题材日期",
	ztmc: "题材名称",
	gld: "关联度",
	rxsj: "收录时间",
	ztnr: "内容",
	arec: "记录编号",
	id: "板块编号",
	rec_id: "配置分类"
};

const HOT_TOPIC_EVENT_DRIVEN_FIELDS = {
	cjrq: "创建时间",
	sjmc: "事件名称",
	rec_id: "记录编号",
	sjxz: "事件类型"
};

export const HOT_TOPIC_INFO_OVERVIEW_RESULT_SET_SPECS = [{
	name: "info_overview",
	index: 0,
	fieldMap: HOT_TOPIC_INFO_OVERVIEW_FIELDS,
	headers: ["栏目名称", "内容"],
	layout: "table",
	maxRows: 50
}];

export const HOT_TOPIC_BOARD_FAMILY_RESULT_SET_SPECS = [{
	name: "board_family",
	index: 0,
	fieldMap: HOT_TOPIC_BOARD_FAMILY_FIELDS,
	headers: [
		"分类",
		"板块创建日期",
		"板块名称",
		"关联度",
		"收录时间",
		"内容",
		"记录编号",
		"板块编号",
		"配置分类"
	],
	layout: "table",
	maxRows: 50
}];

export const HOT_TOPIC_THEME_LIBRARY_RESULT_SET_SPECS = [{
	name: "theme_library",
	index: 0,
	fieldMap: HOT_TOPIC_THEME_LIBRARY_FIELDS,
	headers: [
		"分类",
		"题材日期",
		"题材名称",
		"关联度",
		"收录时间",
		"内容",
		"记录编号",
		"板块编号",
		"配置分类"
	],
	layout: "table",
	maxRows: 50
}];

export const HOT_TOPIC_EVENT_DRIVEN_RESULT_SET_SPECS = [{
	name: "event_driven",
	index: 0,
	fieldMap: HOT_TOPIC_EVENT_DRIVEN_FIELDS,
	headers: [
		"创建时间",
		"事件名称",
		"记录编号",
		"事件类型"
	],
	layout: "table",
	maxRows: 50
}];

export function buildHotTopicInfoOverviewSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const firstColumn = String(getFirstRowValue(tables[0], "column_name") ?? "").trim();
	const parts = nonEmptyParts([rowCount > 0 ? `栏目 ${rowCount} 条` : void 0, firstColumn ? `首个栏目 ${firstColumn}` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildHotTopicBoardFamilySummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const firstBoardName = String(getFirstRowValue(tables[0], "board_name") ?? "").trim();
	const parts = nonEmptyParts([rowCount > 0 ? `板块 ${rowCount} 条` : void 0, firstBoardName ? `首个板块 ${firstBoardName}` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildHotTopicThemeLibrarySummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const firstTopicName = String(getFirstRowValue(tables[0], "topic_name") ?? "").trim();
	const parts = nonEmptyParts([rowCount > 0 ? `题材 ${rowCount} 条` : void 0, firstTopicName ? `首个题材 ${firstTopicName}` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildHotTopicEventDrivenSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const firstEventName = String(getFirstRowValue(tables[0], "event_name") ?? "").trim();
	const parts = nonEmptyParts([rowCount > 0 ? `事件 ${rowCount} 条` : void 0, firstEventName ? `首个事件 ${firstEventName}` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}
