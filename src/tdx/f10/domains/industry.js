import { asOptionalString, isPlainObject, isResultSetResponse } from "../core/utils.js";
import {
	formatCompactDate,
	getFirstRowValue,
	mapSelectedRowPreserveUnknown,
	nonEmptyParts,
	normalizeParsedTable,
	readRawCacheInfo,
	resultSetToRows,
	toDisplayValue
} from "./shared.js";

export const INDUSTRY_IMPORTANT_EVENTS_RESULT_SET_SPECS = [{
	name: "important_events",
	index: 0,
	fieldMap: {
		bt: "标题",
		rq: "日期",
		crrq: "创建时间",
		rec_id: "记录编号",
		contents: "内容"
	},
	headers: [
		"标题",
		"日期",
		"创建时间",
		"记录编号",
		"内容"
	],
	layout: "table",
	maxRows: 20
}];

const INDUSTRY_VALUATION_QUERY_TYPE_01_FIELDS = {
	T001: "证券代码",
	T002: "证券名称",
	T003: "交易日期",
	T004: "滚动市盈率"
};

const INDUSTRY_VALUATION_QUERY_TYPE_01_META_FIELDS = { rq: "交易日期" };

const INDUSTRY_VALUATION_QUERY_TYPE_02_COMPONENT_FIELDS = {
	T001: "排名",
	T002: "证券代码",
	T003: "证券名称",
	T004: "交易日期",
	T005: "滚动市盈率",
	T006: "静态市盈率",
	T007: "最新市净率",
	T008: "滚动市销率",
	T009: "滚动市现率",
	sc: "市场"
};

const INDUSTRY_VALUATION_QUERY_TYPE_02_SNAPSHOT_FIELDS = {
	T002: "证券代码",
	T003: "证券名称",
	T004: "交易日期",
	T005: "滚动市盈率",
	T006: "静态市盈率",
	T007: "最新市净率",
	T008: "滚动市销率",
	T009: "滚动市现率",
	sc: "市场"
};

const INDUSTRY_VALUATION_QUERY_TYPE_02_MARKET_FIELDS = {
	T004: "交易日期",
	T005: "滚动市盈率",
	T006: "静态市盈率",
	T007: "最新市净率",
	T008: "滚动市销率",
	T009: "滚动市现率"
};

export const INDUSTRY_VALUATION_QUERY_TYPE_01_RESULT_SET_SPECS = [
	{
		name: "individual_stock",
		index: 0,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_01_FIELDS,
		headers: [
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率"
		],
		layout: "table",
		maxRows: 30
	},
	{
		name: "industry_board",
		index: 1,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_01_FIELDS,
		headers: [
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率"
		],
		layout: "table",
		maxRows: 30
	},
	{
		name: "hs300",
		index: 2,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_01_FIELDS,
		headers: [
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率"
		],
		layout: "table",
		maxRows: 30
	},
	{
		name: "meta",
		index: 3,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_01_META_FIELDS,
		headers: ["交易日期"],
		layout: "record"
	}
];

export const INDUSTRY_VALUATION_QUERY_TYPE_02_RESULT_SET_SPECS = [
	{
		name: "components",
		index: 0,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_02_COMPONENT_FIELDS,
		headers: [
			"排名",
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率",
			"静态市盈率",
			"最新市净率",
			"滚动市销率",
			"滚动市现率",
			"市场"
		],
		layout: "table",
		maxRows: 30
	},
	{
		name: "industry_board_snapshot",
		index: 1,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_02_SNAPSHOT_FIELDS,
		headers: [
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率",
			"静态市盈率",
			"最新市净率",
			"滚动市销率",
			"滚动市现率",
			"市场"
		],
		layout: "table",
		maxRows: 20
	},
	{
		name: "hs300_snapshot",
		index: 2,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_02_SNAPSHOT_FIELDS,
		headers: [
			"证券代码",
			"证券名称",
			"交易日期",
			"滚动市盈率",
			"静态市盈率",
			"最新市净率",
			"滚动市销率",
			"滚动市现率",
			"市场"
		],
		layout: "table",
		maxRows: 20
	},
	{
		name: "market_average_snapshot",
		index: 3,
		fieldMap: INDUSTRY_VALUATION_QUERY_TYPE_02_MARKET_FIELDS,
		headers: [
			"交易日期",
			"滚动市盈率",
			"静态市盈率",
			"最新市净率",
			"滚动市销率",
			"滚动市现率"
		],
		layout: "table",
		maxRows: 20
	}
];

function buildIndustryChainSummary(tables, request) {
	const title = String(getFirstRowValue(tables[0], "title") ?? "").trim();
	const chartType = String(getFirstRowValue(tables[0], "chartType") ?? "").trim();
	const nodeCount = tables[1]?.rows.length ?? 0;
	const linkCount = tables[2]?.rows.length ?? 0;
	const parts = nonEmptyParts([
		title || void 0,
		chartType || void 0,
		nodeCount > 0 ? `${nodeCount} nodes` : void 0,
		linkCount > 0 ? `${linkCount} links` : void 0
	]);
	return `${request.industryCode} industry chain${parts.length > 0 ? ` - ${parts.join(", ")}` : ""}`;
}

const INDUSTRY_CHAIN_METADATA_FIELDS = {
	T001: "标题",
	T002: "状态标记",
	T003: "创建时间",
	T004: "图表类型",
	T005: "画布宽度",
	T006: "画布高度",
	moduser: "修改人",
	modtime: "修改时间",
	rec_id: "记录编号"
};

function parseJsonObject(value) {
	if (typeof value !== "string" || !value.trim()) return;
	try {
		const parsed = JSON.parse(value);
		return isPlainObject(parsed) ? parsed : void 0;
	} catch {
		return;
	}
}

function readNestedValue(value, path) {
	let current = value;
	for (const key of path) {
		if (!isPlainObject(current)) return;
		current = current[key];
	}
	return current;
}

function getTextFromIndustryPayload(payload) {
	const candidates = [readNestedValue(payload, [
		"attrs",
		"text",
		"text"
	]), readNestedValue(payload, [
		"attrs",
		"label",
		"text"
	])];
	for (const candidate of candidates) if (typeof candidate === "string" && candidate.trim()) return candidate.trim();
	const labels = isPlainObject(payload) ? payload.labels : void 0;
	if (Array.isArray(labels)) for (const label of labels) {
		if (!isPlainObject(label)) continue;
		const text = readNestedValue(label, [
			"attrs",
			"text",
			"text"
		]);
		if (typeof text === "string" && text.trim()) return text.trim();
	}
}

function getNumberFromIndustryPayload(payload, path) {
	const value = readNestedValue(payload, path);
	if (typeof value === "number" && Number.isFinite(value)) return value;
	if (typeof value === "string" && value.trim()) {
		const numeric = Number(value.trim());
		if (Number.isFinite(numeric)) return numeric;
	}
}

function getStringFromIndustryPayload(payload, path) {
	const value = readNestedValue(payload, path);
	return typeof value === "string" && value.trim() ? value.trim() : void 0;
}

function normalizeMaybeCodeValue(value) {
	if (!value) return;
	const trimmed = value.trim();
	return trimmed && trimmed !== "0" ? trimmed : void 0;
}

function parseIndustryChainMetadataTable(resultSet) {
	const firstRow = resultSetToRows(resultSet)[0];
	return {
		name: "metadata",
		rows: firstRow ? [mapSelectedRowPreserveUnknown(firstRow, INDUSTRY_CHAIN_METADATA_FIELDS)] : [],
		layout: "record"
	};
}

function parseIndustryChainElementTables(resultSet) {
	const rows = resultSetToRows(resultSet);
	const nodes = [];
	const links = [];
	for (const row of rows) {
		const payload = parseJsonObject(row.T003);
		const payloadType = getStringFromIndustryPayload(payload, ["type"]) || (typeof row.T008 === "string" ? row.T008 : void 0) || "unknown";
		const elementId = getStringFromIndustryPayload(payload, ["id"]) || (typeof row.T002 === "string" ? row.T002 : void 0) || "";
		const groupId = getStringFromIndustryPayload(payload, ["group_id"]) || (row.T004 !== void 0 ? String(row.T004) : void 0);
		if (/arrow/i.test(payloadType)) {
			const linkRow = {
				elementId,
				type: payloadType
			};
			const sourceId = getStringFromIndustryPayload(payload, ["source", "id"]);
			const targetId = getStringFromIndustryPayload(payload, ["target", "id"]);
			const vertexCount = Array.isArray(payload?.vertices) ? payload.vertices.length : 0;
			if (sourceId) linkRow.sourceId = sourceId;
			if (targetId) linkRow.targetId = targetId;
			if (groupId) linkRow.groupId = groupId;
			if (vertexCount > 0) linkRow.vertexCount = vertexCount;
			links.push(linkRow);
			continue;
		}
		const nodeRow = {
			elementId,
			type: payloadType
		};
		const text = getTextFromIndustryPayload(payload);
		const x = getNumberFromIndustryPayload(payload, ["position", "x"]);
		const y = getNumberFromIndustryPayload(payload, ["position", "y"]);
		const width = getNumberFromIndustryPayload(payload, ["size", "width"]);
		const height = getNumberFromIndustryPayload(payload, ["size", "height"]);
		const industryCode = normalizeMaybeCodeValue(getStringFromIndustryPayload(payload, ["hyid"]));
		const productLineId = normalizeMaybeCodeValue(getStringFromIndustryPayload(payload, ["plid"]));
		const stockId = normalizeMaybeCodeValue(getStringFromIndustryPayload(payload, ["gsid"]));
		const backgroundId = normalizeMaybeCodeValue(getStringFromIndustryPayload(payload, ["backid"]));
		const hasStock = row.hasGs !== void 0 ? toDisplayValue(row.hasGs, "hasStock") : void 0;
		if (text) nodeRow.text = text;
		if (x !== void 0) nodeRow.x = x;
		if (y !== void 0) nodeRow.y = y;
		if (width !== void 0) nodeRow.width = width;
		if (height !== void 0) nodeRow.height = height;
		if (industryCode) nodeRow.industryCode = industryCode;
		if (productLineId) nodeRow.productLineId = productLineId;
		if (stockId) nodeRow.stockId = stockId;
		if (backgroundId) nodeRow.backgroundId = backgroundId;
		if (groupId) nodeRow.groupId = groupId;
		if (hasStock !== void 0 && hasStock !== "") nodeRow.hasStock = hasStock;
		nodes.push(nodeRow);
	}
	return [{
		name: "graph_nodes",
		rows: nodes,
		headers: [
			"文本",
			"类型",
			"行业代码",
			"产品线编号",
			"股票编号",
			"横坐标",
			"纵坐标",
			"宽度",
			"高度",
			"分组编号",
			"是否含个股",
			"元素编号"
		],
		layout: "table",
		maxRows: 30
	}, {
		name: "graph_links",
		rows: links,
		headers: [
			"类型",
			"来源编号",
			"目标编号",
			"顶点数量",
			"分组编号",
			"元素编号"
		],
		layout: "table",
		maxRows: 30
	}];
}

function parseIndustryChainResultSets(rawData) {
	const tables = [];
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	if (!isResultSetResponse(rawData) || !Array.isArray(rawData.ResultSets)) return {
		tables,
		hitCache,
		errorCode
	};
	tables.push(parseIndustryChainMetadataTable(rawData.ResultSets[0]));
	tables.push(...parseIndustryChainElementTables(rawData.ResultSets[1]));
	return {
		tables,
		hitCache,
		errorCode
	};
}

export function transformIndustryChainPreset(rawData, request) {
	const { tables, hitCache, errorCode } = parseIndustryChainResultSets(rawData);
	return {
		parser: "industry_chain",
		summary: buildIndustryChainSummary(tables, { industryCode: asOptionalString(String(request.industryCode ?? "")) ?? "" }),
		tables: tables.map((table) => normalizeParsedTable(table)),
		hitCache,
		errorCode
	};
}

export function buildIndustryImportantEventsSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const latestDate = String(getFirstRowValue(tables[0], "date") ?? getFirstRowValue(tables[0], "createdAt") ?? "").trim();
	const parts = nonEmptyParts([latestDate ? `最新日期 ${String(formatCompactDate(latestDate))}` : void 0, rowCount > 0 ? `事件 ${rowCount} 条` : void 0]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildIndustryValuationQueryType01Summary(tables) {
	const latestDate = String(getFirstRowValue(tables[3], "tradeDate") ?? getFirstRowValue(tables[0], "tradeDate") ?? getFirstRowValue(tables[1], "tradeDate") ?? getFirstRowValue(tables[2], "tradeDate") ?? "").trim();
	const parts = nonEmptyParts([
		latestDate ? `最新日期 ${String(formatCompactDate(latestDate))}` : void 0,
		(tables[0]?.rows.length ?? 0) > 0 ? `个股 ${tables[0]?.rows.length ?? 0} 条` : void 0,
		(tables[1]?.rows.length ?? 0) > 0 ? `行业板块 ${tables[1]?.rows.length ?? 0} 条` : void 0,
		(tables[2]?.rows.length ?? 0) > 0 ? `沪深300 ${tables[2]?.rows.length ?? 0} 条` : void 0
	]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}

export function buildIndustryValuationQueryType02Summary(tables) {
	const latestDate = String(getFirstRowValue(tables[1], "tradeDate") ?? getFirstRowValue(tables[2], "tradeDate") ?? getFirstRowValue(tables[3], "tradeDate") ?? getFirstRowValue(tables[0], "tradeDate") ?? "").trim();
	const parts = nonEmptyParts([
		latestDate ? `最新日期 ${String(formatCompactDate(latestDate))}` : void 0,
		(tables[0]?.rows.length ?? 0) > 0 ? `个股 ${tables[0]?.rows.length ?? 0} 条` : void 0,
		(tables[1]?.rows.length ?? 0) > 0 ? `行业板块 ${tables[1]?.rows.length ?? 0} 条` : void 0,
		(tables[2]?.rows.length ?? 0) > 0 ? `沪深300 ${tables[2]?.rows.length ?? 0} 条` : void 0,
		(tables[3]?.rows.length ?? 0) > 0 ? `市场平均 ${tables[3]?.rows.length ?? 0} 条` : void 0
	]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}
