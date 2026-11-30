import { isPlainObject, isResultSet, isResultSetResponse } from "../core/utils.js";

const DISPLAY_FIELD_LABELS = {
	accountingFirm: "会计师事务所",
	actualRaisedGross: "实际募资总额",
	actualRaisedNet: "实际净募资额",
	adjustingConst: "调整常数",
	adjustingFactor: "调整因子",
	affiliateName: "关联方名称",
	age: "年龄",
	alias: "别名",
	allocationCommitment: "配售承诺",
	allotmentSuccessRate: "中签率",
	amount_10k_cny: "金额(万元)",
	annualCompensation: "年度薪酬",
	asOfDate: "截至日期",
	aud100ToCny: "100澳元兑人民币",
	baseReportDate: "基准报告期",
	boardCategory: "板块分类",
	boardCode: "板块代码",
	boardCount: "板块数量",
	boardInterpretation: "板块解读",
	boardLogo: "板块图标",
	boardRank: "板块排名",
	boardReturn: "板块涨幅",
	boardSecretary: "董事会秘书",
	boardSecretaryEmail: "董秘邮箱",
	boardType: "板块类型",
	board_created_at: "板块创建日期",
	board_id: "板块编号",
	board_name: "板块名称",
	bookValuePerShare: "每股净资产",
	businessCategory: "业务分类",
	businessScope: "经营范围",
	buy_amount: "买入金额",
	buy_ratio: "买入占比",
	buyer_department: "买方营业部",
	cad100ToCny: "100加元兑人民币",
	canvasHeight: "画布高度",
	canvasWidth: "画布宽度",
	capitalUnit: "资本单位",
	category: "分类",
	chairman: "董事长",
	chairmanProfileJump: "董事长资料链接",
	chartType: "图表类型",
	chf100ToCny: "100瑞郎兑人民币",
	close: "收盘价",
	closePrice: "收盘价",
	cny100ToAed: "100人民币兑阿联酋迪拉姆",
	cny100ToDkk: "100人民币兑丹麦克朗",
	cny100ToMxn: "100人民币兑墨西哥比索",
	cny100ToMyr: "100人民币兑马来西亚林吉特",
	cny100ToNok: "100人民币兑挪威克朗",
	cny100ToPln: "100人民币兑波兰兹罗提",
	cny100ToRub: "100人民币兑俄罗斯卢布",
	cny100ToSar: "100人民币兑沙特里亚尔",
	cny100ToSek: "100人民币兑瑞典克朗",
	cny100ToTry: "100人民币兑土耳其里拉",
	cny100ToZar: "100人民币兑南非兰特",
	cny1ToHuf: "1人民币兑匈牙利福林",
	cny1ToKrw: "1人民币兑韩元",
	column_name: "栏目名称",
	companyName: "公司名称",
	companyProfile: "公司简介",
	componentCount: "成份股数量",
	config_category: "配置分类",
	consolidationLabel: "并表口径",
	contactPhone: "联系电话",
	content: "内容",
	controllingShareholder: "控股股东",
	conversionRatio: "换算比例",
	count: "数量",
	createdAt: "创建时间",
	createdDate: "创建日期",
	created_at: "创建时间",
	csrcIndustry: "证监会行业",
	currencyCode: "币种代码",
	currencyName: "币种名称",
	date: "日期",
	debtRatio: "资产负债率",
	description: "描述",
	downCount: "下跌家数",
	education: "学历",
	elementId: "元素编号",
	employeeCount: "员工人数",
	endDate: "结束日期",
	englishName: "英文名称",
	eps: "每股收益",
	esgReportTitle: "环境社会治理报告标题",
	eur100ToCny: "100欧元兑人民币",
	event_code: "事件代码",
	event_name: "事件名称",
	event_type: "事件类型",
	extendedAbbr: "扩展简称",
	firstDayClosePrice: "首日收盘价",
	firstDayCloseReturn: "首日收盘涨幅",
	firstDayOpenPrice: "首日开盘价",
	forecastEndDate: "预测截止期",
	formerNames: "曾用名",
	fxTimestamp: "汇率时间",
	gbp100ToCny: "100英镑兑人民币",
	gender: "性别",
	generalManager: "总经理",
	groupId: "分组编号",
	hasStock: "是否含个股",
	height: "高度",
	hkd100ToCny: "100港元兑人民币",
	holder_name: "股东名称",
	holder_type: "股东类型",
	holdingRatio: "持股比例",
	holding_market_value: "持股市值",
	holding_ratio: "持股比例",
	holding_shares: "持股数量",
	includedInConsolidation: "纳入合并范围",
	included_at: "收录时间",
	indexCalculationMethod: "指数计算方法",
	industryCode: "行业代码",
	investmentAmount: "投资金额",
	issuePeRatio: "发行市盈率",
	issuePrice: "发行价",
	issuePricingMethod: "发行定价方式",
	jpy100ToCny: "100日元兑人民币",
	lawFirm: "律师事务所",
	leadUnderwriter: "主承销商",
	leadingStock: "领涨股",
	legalRepresentative: "法定代表人",
	listingBoard: "上市板块",
	listingDate: "上市日期",
	listingSponsor: "上市保荐机构",
	listingStandard: "上市标准",
	logoUrl: "图标链接",
	mainBusiness: "主营业务",
	market: "市场",
	marketMakerCount: "做市商数量",
	marketMakers: "做市商",
	metricT005: "指标005",
	metricT006: "指标006",
	metricT007: "指标007",
	metricT024: "指标024",
	metricT025: "指标025",
	metricT031: "指标031",
	metricT032: "指标032",
	metricT033: "指标033",
	modifiedAt: "修改时间",
	modifiedBy: "修改人",
	mop100ToCny: "100澳门元兑人民币",
	name: "名称",
	netProfit: "净利润",
	net_amount: "净额",
	nzd100ToCny: "100新西兰元兑人民币",
	offeringMethod: "发行方式",
	offeringSystem: "发行制度",
	offeringTargets: "发行对象",
	officeAddress: "办公地址",
	page_no: "页码",
	parValuePerShare: "每股面值",
	pb: "市净率",
	pbMrq: "最新市净率",
	pcfTtm: "滚动市现率",
	pe: "市盈率",
	peLyr: "静态市盈率",
	peTtm: "滚动市盈率",
	personId: "人员编号",
	plannedRaisedAmount: "拟募资金额",
	positionCategory: "持仓分类",
	positionCode: "持仓代码",
	postIssueBookValuePerShare: "发行后每股净资产",
	preIssueBookValuePerShare: "发行前每股净资产",
	premium_discount_rate: "溢折价率",
	price: "价格",
	productLineId: "产品线编号",
	productNames: "产品名称",
	profitRatio: "利润占比",
	profitStatus: "盈利状态",
	prospectusUrl: "招股书链接",
	psTtm: "滚动市销率",
	publicIssuedShares: "公开发行股数",
	rank: "排名",
	ranking_info: "排名信息",
	reason: "原因",
	recordId: "记录编号",
	record_id: "记录编号",
	region: "地区",
	registeredAddress: "注册地址",
	registeredCapital: "注册资本",
	relatedIndices: "相关指数",
	relatedInfo: "关联信息",
	relatedListedCompanies: "关联上市公司",
	related_code: "关联代码",
	related_names: "关联名称",
	related_setcode: "关联集合代码",
	relation_score: "关联度",
	relationship: "关系",
	relevanceDescription: "关联说明",
	relevanceScore: "关联评分",
	reportUrl: "报告链接",
	report_date: "报告期",
	researchIndustry: "研究行业",
	return10d: "10日涨幅",
	return1y: "1年涨幅",
	return20d: "20日涨幅",
	return30d: "30日涨幅",
	return5d: "5日涨幅",
	revenueComponent: "收入构成",
	revenueRatio: "收入占比",
	roe: "净资产收益率",
	seat_name: "席位名称",
	securityCode: "证券代码",
	securityName: "证券名称",
	sell_amount: "卖出金额",
	sell_ratio: "卖出占比",
	seller_department: "卖方营业部",
	seriesFlag: "序列标识",
	sgd100ToCny: "100新加坡元兑人民币",
	shanghaiReturn: "上证涨幅",
	shareClass: "股份类别",
	share_change: "股份变动",
	sharesAtPeriodEnd: "期末股数",
	sharesAtPeriodStart: "期初股数",
	short_name: "简称",
	side: "方向",
	sinceListingReturn: "上市以来涨幅",
	sourceId: "来源编号",
	statusFlag: "状态标记",
	stockId: "股票编号",
	tag: "标签",
	targetId: "目标编号",
	text: "文本",
	title: "标题",
	topic_date: "题材日期",
	topic_name: "题材名称",
	totalIssueFees: "发行总费用",
	totalIssuedShares: "发行总股数",
	totalMarketValue: "总市值",
	totalShares: "总股本",
	totalSharesReported: "报告总股本",
	total_count: "总数",
	total_shares: "总股数",
	tradeDate: "交易日期",
	trade_date: "交易日期",
	tradingDay: "交易日",
	turnover: "换手率",
	turnoverAmount: "成交额",
	twd100ToCny: "100新台币兑人民币",
	type: "类型",
	unifiedSocialCreditCode: "统一社会信用代码",
	upCount: "上涨家数",
	updatedAt: "更新时间",
	usd100ToCny: "100美元兑人民币",
	value: "值",
	vertexCount: "顶点数量",
	volume_10k_shares: "成交量(万股)",
	votingRatio: "表决权比例",
	votingRights: "表决权",
	website: "网站",
	width: "宽度",
	x: "横坐标",
	y: "纵坐标"
};

const DISPLAY_FIELD_ALIASES = Object.entries(DISPLAY_FIELD_LABELS).reduce((acc, [englishKey, chineseKey]) => {
	acc[chineseKey] ??= [];
	acc[chineseKey].push(englishKey);
	return acc;
}, {});

function isDateLikeLabel(label) {
	return /(date|day|at)$/i.test(label) || /(日期|时间|报告期|截止期|公告日|交易日|更新日|创建日|上市日|解禁日|变动日)/.test(label);
}

function isCodeLikeLabel(label) {
	return /(id|flag)$/i.test(label) || /(代码|编号|标识|记录号)$/.test(label);
}

export function formatCompactDate(value) {
	const raw = typeof value === "number" ? String(value) : String(value ?? "").trim();
	if (/^\d{8}$/.test(raw)) return `${raw.slice(0, 4)}-${raw.slice(4, 6)}-${raw.slice(6, 8)}`;
	return typeof value === "number" ? value : raw;
}

export function toDisplayValue(value, label = "") {
	if (typeof value === "number") return value;
	if (typeof value !== "string") return String(value);
	const trimmed = value.trim();
	if (!trimmed) return "";
	if (/^0\d+$/.test(trimmed) || isCodeLikeLabel(label) || isDateLikeLabel(label)) return trimmed;
	const numeric = Number(trimmed);
	if (Number.isFinite(numeric) && (trimmed.includes(".") || trimmed.includes("e") || trimmed.includes("E") || Math.abs(numeric) <= Number.MAX_SAFE_INTEGER)) return numeric;
	return trimmed;
}

export function mapResultRow(row, fieldMap) {
	const mapped = {};
	if (fieldMap) for (const [sourceKey, targetKey] of Object.entries(fieldMap)) {
		const value = row[sourceKey];
		if (value === void 0 || value === null || value === "") continue;
		mapped[targetKey] = isDateLikeLabel(targetKey) ? formatCompactDate(value) : toDisplayValue(value, targetKey);
	}
	for (const [key, value] of Object.entries(row)) {
		if (fieldMap && key in fieldMap || value === void 0 || value === null || value === "") continue;
		mapped[key] = isDateLikeLabel(key) ? formatCompactDate(value) : toDisplayValue(value, key);
	}
	return normalizeParsedRow(mapped);
}

export function resultSetToRows(resultSet) {
	if (!resultSet || !Array.isArray(resultSet.ColName) || !Array.isArray(resultSet.Content)) return [];
	return resultSet.Content.filter((row) => Array.isArray(row)).map((row) => {
		const mapped = {};
		resultSet.ColName?.forEach((columnName, index) => {
			mapped[columnName] = row[index];
		});
		return mapped;
	});
}

export function objectRowToDisplayRow(row) {
	const mapped = {};
	for (const [key, value] of Object.entries(row)) if (value !== void 0 && value !== null && value !== "") mapped[key] = toDisplayValue(value, key);
	return normalizeParsedRow(mapped);
}

export function transformArrayPayload(rawData, specs) {
	if (!Array.isArray(rawData) || rawData.length === 0 || specs.length === 0) return [];
	const spec = specs[0];
	const objectRows = rawData.filter((row) => isPlainObject(row));
	if (objectRows.length === rawData.length) return [{
		name: spec.name,
		rows: objectRows.map((row) => mapResultRow(row, spec.fieldMap)),
		headers: spec.headers,
		layout: spec.layout,
		maxRows: spec.maxRows,
		index: spec.index ?? 0
	}];
	const scalarRows = rawData.filter((row) => !Array.isArray(row) && !isPlainObject(row));
	if (scalarRows.length === rawData.length) return [{
		name: spec.name,
		rows: scalarRows.map((value) => ({ value: toDisplayValue(value, "value") })),
		headers: ["值"],
		layout: "table",
		maxRows: spec.maxRows,
		index: spec.index ?? 0
	}];
	const arrayRows = rawData.filter((row) => Array.isArray(row));
	if (arrayRows.length >= 2) {
		const headerRow = arrayRows[0];
		if (headerRow.every((cell) => typeof cell === "string")) {
			const rows = arrayRows.slice(1).map((row) => {
				const mapped = {};
				headerRow.forEach((header, index) => {
					mapped[String(header)] = row[index];
				});
				return mapResultRow(mapped, spec.fieldMap);
			});
			return [{
				name: spec.name,
				rows,
				headers: spec.headers,
				layout: spec.layout,
				maxRows: spec.maxRows,
				index: spec.index ?? 0
			}];
		}
	}
	return [];
}

export function getFirstRowValue(table, key) {
	const firstRow = table?.rows[0];
	if (!firstRow) return;
	if (key in firstRow) return firstRow[key];
	const displayKey = DISPLAY_FIELD_LABELS[key] ?? key;
	if (displayKey in firstRow) return firstRow[displayKey];
	for (const alias of DISPLAY_FIELD_ALIASES[key] ?? []) if (alias in firstRow) return firstRow[alias];
}

export function nonEmptyParts(parts) {
	return parts.map((part) => String(part ?? "").trim()).filter(Boolean);
}

export function readRawCacheInfo(rawData) {
	return {
		hitCache: isResultSetResponse(rawData) ? typeof rawData.hitCache === "boolean" ? rawData.hitCache : typeof rawData.HitCache === "string" ? rawData.HitCache : void 0 : void 0,
		errorCode: isResultSetResponse(rawData) && typeof rawData.ErrorCode === "number" ? rawData.ErrorCode : void 0
	};
}

export function mapSelectedRow(row, fieldMap) {
	const mapped = {};
	for (const [sourceKey, targetKey] of Object.entries(fieldMap)) {
		const value = row[sourceKey];
		if (value === void 0 || value === null || value === "") continue;
		mapped[targetKey] = isDateLikeLabel(targetKey) ? formatCompactDate(value) : toDisplayValue(value, targetKey);
	}
	return normalizeParsedRow(mapped);
}

export function mapSelectedRowPreserveUnknown(row, fieldMap) {
	const mapped = mapSelectedRow(row, fieldMap);
	for (const [key, value] of Object.entries(row)) {
		if (key in fieldMap || value === void 0 || value === null || value === "") continue;
		mapped[key] = isDateLikeLabel(key) ? formatCompactDate(value) : toDisplayValue(value, key);
	}
	return normalizeParsedRow(mapped);
}

export function collectObjectRows(input) {
	if (!Array.isArray(input)) return [];
	return input.filter((row) => !!row && typeof row === "object" && !Array.isArray(row));
}

function findResultSetByKey(resultSets, key, fallbackIndex) {
	const matched = resultSets.find((resultSet) => resultSet.ResultSetKey === key);
	if (matched) return matched;
	if (fallbackIndex === void 0) return;
	const candidate = resultSets[fallbackIndex];
	return isResultSet(candidate) ? candidate : void 0;
}

export function mapFirstResultRow(resultSets, key, fieldMap, fallbackIndex) {
	const rows = resultSetToRows(findResultSetByKey(resultSets, key, fallbackIndex));
	if (rows.length === 0) return {};
	return mapSelectedRowPreserveUnknown(rows[0], fieldMap);
}

export function collectMappedRows(resultSets, key, fieldMap, fallbackIndex) {
	return resultSetToRows(findResultSetByKey(resultSets, key, fallbackIndex)).map((row) => mapSelectedRowPreserveUnknown(row, fieldMap));
}

export function parseSequentialResultTables(rawData, resultSets) {
	if (!isResultSetResponse(rawData) || !Array.isArray(rawData.ResultSets)) return null;
	const { hitCache, errorCode } = readRawCacheInfo(rawData);
	return {
		tables: rawData.ResultSets.map((resultSet, index) => {
			const spec = resultSets[index] ?? {
				name: resultSet.ResultSetKey || `table${index}`,
				layout: "table"
			};
			return {
				name: spec.name,
				rows: isResultSet(resultSet) ? resultSetToRows(resultSet).map((row) => spec.fieldMap ? mapSelectedRowPreserveUnknown(row, spec.fieldMap) : mapResultRow(row)) : [],
				headers: spec.headers,
				layout: spec.layout,
				maxRows: spec.maxRows
			};
		}),
		hitCache,
		errorCode
	};
}

export function countDistinctValues(rows, key) {
	return new Set(rows.map((row) => String(row[key] ?? "").trim()).filter(Boolean)).size;
}

export function formatPercentValue(value) {
	if (value === void 0 || value === null || value === "") return;
	return typeof value === "number" ? `${value}%` : String(value);
}

export function normalizeCompactOrDashedDate(value) {
	if (!value?.trim()) return;
	const trimmed = value.trim();
	if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
	if (/^\d{8}$/.test(trimmed)) return `${trimmed.slice(0, 4)}-${trimmed.slice(4, 6)}-${trimmed.slice(6, 8)}`;
	return trimmed;
}

export function normalizeParsedRow(row) {
	const normalized = {};
	for (const [key, value] of Object.entries(row)) {
		if (value === void 0 || value === null || value === "") continue;
		const displayKey = DISPLAY_FIELD_LABELS[key] ?? key;
		const finalKey = displayKey in normalized && displayKey !== key ? `${displayKey}(${key})` : displayKey;
		const finalValue = typeof value === "number" || typeof value === "string" ? value : toDisplayValue(value, key);
		normalized[finalKey] = finalValue;
		const aliases = new Set(DISPLAY_FIELD_ALIASES[finalKey] ?? []);
		if (finalKey !== key) aliases.add(key);
		for (const alias of aliases) {
			if (alias === finalKey) continue;
			Object.defineProperty(normalized, alias, {
				value: finalValue,
				enumerable: false,
				configurable: true,
				writable: true
			});
		}
	}
	return normalized;
}

export function normalizeParsedTable(table) {
	return {
		name: table.name,
		rows: Array.isArray(table.rows) ? table.rows.map((row) => normalizeParsedRow(row)) : [],
		headers: table.headers?.map((header) => DISPLAY_FIELD_LABELS[header] ?? header),
		layout: table.layout,
		maxRows: table.maxRows,
		resultSetKey: table.resultSetKey,
		index: table.index
	};
}
