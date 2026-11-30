import { asOptionalString, isResultSetResponse } from "../core/utils.js";
import {
	collectObjectRows,
	getFirstRowValue,
	mapSelectedRow,
	mapSelectedRowPreserveUnknown,
	nonEmptyParts,
	normalizeParsedRow,
	resultSetToRows,
	toDisplayValue
} from "./shared.js";

function collectFinancialRowGroups(rawData) {
	if (isResultSetResponse(rawData) && Array.isArray(rawData.ResultSets)) return rawData.ResultSets.map((resultSet) => resultSetToRows(resultSet));
	if (!Array.isArray(rawData)) return [];
	const directRows = collectObjectRows(rawData);
	if (directRows.length > 0) return [directRows];
	return rawData.map((item) => collectObjectRows(item));
}

function collectFinancialRows(rawData, groupIndex = 0) {
	return collectFinancialRowGroups(rawData)[groupIndex] ?? [];
}

function parseBusinessResult(rawData, params) {
	const rowGroups = collectFinancialRowGroups(rawData);
	if (rowGroups.length < 3) return null;
	const categoryRows = (rowGroups[0] ?? []).map((row) => mapSelectedRowPreserveUnknown(row, {
		N001: "分类方式",
		N002: "项目个数",
		N003: "总收入",
		N010: "分类方式ID"
	}));
	const itemRows = (rowGroups[1] ?? []).map((row) => mapSelectedRowPreserveUnknown(row, {
		N004: "主营构成",
		N006: "收入比例",
		N010: "分类方式ID"
	}));
	const detailRows = (rowGroups[2] ?? []).map((row) => mapSelectedRowPreserveUnknown(row, {
		N004: "主营构成",
		N005: "主营收入",
		N006: "收入比例",
		N007: "毛利率",
		N010: "分类方式ID"
	}));
	const itemsByCategory = {};
	const detailsByCategory = {};
	for (const row of itemRows) {
		const categoryId = String(row["分类方式ID"] ?? "unknown");
		itemsByCategory[categoryId] ??= [];
		itemsByCategory[categoryId].push(row);
	}
	for (const row of detailRows) {
		const categoryId = String(row["分类方式ID"] ?? "unknown");
		detailsByCategory[categoryId] ??= [];
		detailsByCategory[categoryId].push(row);
	}
	return {
		reportType: params.reportType,
		code: params.code,
		parser: "business",
		data: categoryRows,
		categories: categoryRows,
		itemsByCategory,
		detailsByCategory,
		summary: `${params.code} 主营构成 - 共 ${categoryRows.length} 种分类方式`
	};
}

function parseEmployeeStructureResult(rawData, params) {
	const rows = collectFinancialRows(rawData);
	if (rows.length === 0) return null;
	const data = rows.map((row) => ({
		报告期: toDisplayValue(row.T002, "报告期"),
		类别编码: toDisplayValue(row.T003, "类别编码"),
		类别名称: toDisplayValue(row.sT003, "类别名称"),
		项目名称: toDisplayValue(row.T004, "项目名称"),
		员工数量: toDisplayValue(row.T005, "员工数量"),
		员工占比: toDisplayValue(row.T006, "员工占比")
	}));
	return {
		reportType: params.reportType,
		code: params.code,
		parser: "employee_structure",
		data,
		summary: `${params.code} 员工构成 - 共 ${data.length} 条记录`
	};
}

function parseEmployeeEfficiencyResult(rawData, params) {
	const rows = collectFinancialRows(rawData);
	if (rows.length === 0) return null;
	const data = rows.map((row) => ({
		年度: toDisplayValue(row.N001, "年度"),
		人均扣非净利润: toDisplayValue(row.N002, "人均扣非净利润"),
		人均营业总收入: toDisplayValue(row.N003, "人均营业总收入"),
		人均薪酬: toDisplayValue(row.N004, "人均薪酬")
	}));
	return {
		reportType: params.reportType,
		code: params.code,
		parser: "employee_efficiency",
		data,
		summary: `${params.code} 员工效益 - 共 ${data.length} 个年度`
	};
}

const REPORT_NAMES = {
	income: "利润表",
	cashflow: "现金流量表",
	balance: "资产负债表",
	industry_rank: "行业排名-财务状况",
	valuation_rank: "行业排名-估值水平",
	special: "专项指标",
	business: "主营构成",
	valuation_history: "估值历史",
	employee_structure: "员工构成",
	employee_efficiency: "员工效益"
};

const INCOME_FIELDS_NON_FINANCE = {
	N001: "截止日期",
	N002: "营业总收入",
	N003: "营业收入",
	N004: "营业总成本",
	N005: "营业成本",
	N006: "营业税金及附加",
	N007: "销售费用",
	N008: "管理费用",
	N009: "研发费用",
	N010: "财务费用",
	N011: "堪探费用",
	N012: "资产减值损失",
	N013: "信用减值损失",
	N014: "公允价值变动净收益",
	N015: "投资收益",
	N016: "联营合营投资收益",
	N017: "资产处置收益",
	N018: "其他收益",
	N019: "营业利润",
	N020: "营业外收入",
	N021: "营业外支出",
	N022: "利润总额",
	N023: "所得税费用",
	N024: "净利润",
	N025: "归属母公司净利润",
	N026: "归属少数股东损益",
	N027: "持续经营净利润",
	N028: "终止经营净利润",
	N029: "基本每股收益",
	N030: "稀释每股收益",
	N031: "其他综合收益",
	N032: "综合收益总额",
	N033: "归属母公司综合收益",
	N034: "归属少数股东综合收益",
	N035: "扣非净利润",
	N036: "资产减值损失(新)",
	N037: "信用减值损失(新)",
	Tdate: "日期"
};

const INCOME_FIELDS_FINANCE = {
	N001: "截止日期",
	N002: "营业收入",
	N003: "利息净收入",
	N004: "利息收入",
	N005: "利息支出",
	N006: "手续费佣金净收入",
	N007: "手续费佣金收入",
	N008: "手续费佣金支出",
	N009: "代理买卖证券净收",
	N010: "证券承销业务净收",
	N011: "委托客户管理资产净收",
	N012: "已赚保费",
	N013: "保险业务收入",
	N014: "分保费收入",
	N015: "分出保费",
	N016: "提取未到期责任准备金",
	N017: "投资收益",
	N018: "联营合营投资收益",
	N019: "公允价值变动收益",
	N020: "汇兑收益",
	N021: "其他业务收入",
	N022: "营业支出",
	N023: "退保金",
	N024: "赔付支出",
	N025: "摊回赔付支出",
	N026: "提取保险责任准备金",
	N027: "摊回保险责任准备金",
	N028: "保单红利支出",
	N029: "分保费用",
	N030: "营业税金及附加",
	N031: "手续费佣金支出2",
	N032: "业务及管理费",
	N033: "摊回分保费用",
	N034: "资产减值损失",
	N035: "信用减值损失",
	N036: "其他业务成本",
	N037: "营业利润",
	N038: "营业外收入",
	N039: "贴补收入",
	N040: "影响利润总额其他科目",
	N041: "营业外支出",
	N042: "利润总额",
	N043: "所得税",
	N044: "影响净利润其他科目",
	N045: "净利润",
	N046: "归属母公司净利润",
	N047: "归属少数股东损益",
	N048: "持续经营净利润",
	N049: "终止经营净利润",
	N050: "基本每股收益",
	N051: "稀释每股收益",
	N052: "其他综合收益",
	N053: "综合收益总额",
	N054: "归属母公司综合收益",
	N055: "归属少数股东综合收益",
	N056: "扣非净利润",
	Tdate: "日期"
};

const CASHFLOW_FIELDS_NON_FINANCE = {
	N001: "截止日期",
	N002: "销售商品收到现金",
	N003: "收到税费返还",
	N004: "收到其他经营活动现金",
	N005: "经营活动现金流入小计",
	N006: "购买商品支付现金",
	N007: "支付职工现金",
	N008: "支付各项税费",
	N009: "支付其他经营活动现金",
	N010: "经营活动现金流出小计",
	N011: "经营活动现金流量净额",
	N012: "收回投资收到现金",
	N013: "投资收益收到现金",
	N014: "处置资产收回现金",
	N015: "处置子公司收到现金",
	N016: "收到其他投资活动现金",
	N017: "投资活动现金流入小计",
	N018: "购建资产支付现金",
	N019: "投资支付现金",
	N020: "取得子公司支付现金",
	N021: "支付其他投资活动现金",
	N022: "投资活动现金流出小计",
	N023: "投资活动现金流量净额",
	N024: "吸收投资收到现金",
	N025: "取得借款收到现金",
	N026: "发行债券收到现金",
	N027: "收到其他筹资活动现金",
	N028: "筹资活动现金流入小计",
	N029: "偿还债务支付现金",
	N030: "分配股利支付现金",
	N031: "支付其他筹资活动现金",
	N032: "筹资活动现金流出小计",
	N033: "筹资活动现金流量净额",
	N034: "汇率变动对现金影响",
	N035: "现金及等价物净增加额",
	N036: "期初现金及等价物余额",
	N037: "期末现金及等价物余额",
	N038: "净利润",
	N039: "资产减值准备",
	N040: "固定资产折旧",
	N041: "无形资产摊销",
	N042: "长期待摊费用摊销",
	N043: "处置资产损失",
	N044: "固定资产报废损失",
	N045: "公允价值变动损失",
	N046: "财务费用",
	N047: "投资损失",
	N048: "递延所得税资产减少",
	N049: "递延所得税负债增加",
	N050: "存货减少",
	N051: "经营性应收项目减少",
	N052: "经营性应付项目增加",
	N053: "其他",
	N054: "经营活动现金流量净额2",
	N055: "债务转为资本",
	N056: "年内到期可转换债券",
	N057: "融资租入固定资产",
	N058: "现金期末余额",
	N059: "现金期初余额",
	N060: "现金等价物期末余额",
	N061: "现金等价物期初余额",
	N062: "其他原因对现金影响",
	N063: "现金等价物净增加额",
	Tdate: "日期"
};

const CASHFLOW_FIELDS_FINANCE = {
	N001: "截止日期",
	N002: "客户存款和同业存放款项净增加额",
	N003: "向中央银行借款净增加额",
	N004: "向其他金融机构拆入资金净增加额",
	N005: "收取利息、手续费及佣金的现金",
	N006: "收到原保险合同保费取得的现金",
	N007: "收到再保业务现金净额",
	N008: "保户储金及投资款净增加额",
	N009: "处置交易性金融资产净增加额",
	N010: "收取买入返售金融资产净增加额",
	N011: "收到的税费返还",
	N012: "收到其他与经营活动有关的现金",
	N013: "经营活动现金流入小计",
	N014: "客户贷款及垫款净增加额",
	N015: "存放中央银行和同业款项净增加额",
	N016: "支付利息、手续费及佣金的现金",
	N017: "支付原保险合同赔付款项的现金",
	N018: "支付再保业务现金净额",
	N019: "支付保单红利的现金",
	N020: "支付给职工以及为职工支付的现金",
	N021: "支付的各项税费",
	N022: "支付其他与经营活动有关的现金",
	N023: "经营活动现金流出小计",
	N024: "经营活动现金流量净额",
	N025: "收回投资收到的现金",
	N026: "取得投资收益收到的现金",
	N027: "处置固定资产、无形资产和其他长期资产收回的现金净额",
	N028: "处置子公司及其他营业单位收到的现金净额",
	N029: "收到其他与投资活动有关的现金",
	N030: "投资活动现金流入小计",
	N031: "投资支付的现金",
	N032: "购建固定资产、无形资产和其他长期资产支付的现金",
	N033: "取得子公司及其他营业单位支付的现金净额",
	N034: "支付其他与投资活动有关的现金",
	N035: "投资活动现金流出小计",
	N036: "投资活动现金流量净额",
	N037: "发行债券收到的现金",
	N038: "吸收投资收到的现金",
	N039: "取得借款收到的现金",
	N040: "收到其他与筹资活动有关的现金",
	N041: "筹资活动现金流入小计",
	N042: "偿还债务支付的现金",
	N043: "分配股利、利润或偿付利息支付的现金",
	N044: "支付其他与筹资活动有关的现金",
	N045: "筹资活动现金流出小计",
	N046: "筹资活动现金流量净额",
	N047: "汇率变动对现金及现金等价物的影响",
	N048: "现金及现金等价物净增加额",
	N049: "期初现金及等价物余额",
	N050: "期末现金及等价物余额",
	Tdate: "日期"
};

const BALANCE_FIELDS_NON_FINANCE = {
	N001: "截止日期",
	N002: "货币资金",
	N003: "交易性金融资产",
	N004: "应收票据及账款",
	N005: "应收票据",
	N006: "应收账款",
	N007: "预付账款",
	N008: "其他应收款",
	N009: "应收利息",
	N010: "应收股利",
	N011: "存货",
	N012: "一年内到期非流动资产",
	N013: "合同资产",
	N014: "其他流动资产",
	N015: "流动资产合计",
	N016: "可供出售金融资产",
	N017: "债权投资",
	N018: "其他债权投资",
	N019: "其他权益工具投资",
	N020: "其他非流动金融资产",
	N021: "持有至到期投资",
	N022: "长期应收款",
	N023: "长期股权投资",
	N024: "投资性房地产",
	N025: "固定资产",
	N026: "固定资产清理",
	N027: "在建工程",
	N028: "工程物资",
	N029: "生产性生物资产",
	N030: "油气资产",
	N031: "无形资产",
	N032: "开发支出",
	N033: "商誉",
	N034: "长期待摊费用",
	N035: "递延所得税资产",
	N036: "其他非流动资产",
	N037: "非流动资产合计",
	N038: "资产合计",
	N039: "短期借款",
	N040: "交易性金融负债",
	N041: "衍生金融负债",
	N042: "应付票据及账款",
	N043: "应付票据",
	N044: "应付账款",
	N045: "预收账款",
	N046: "应付职工薪酬",
	N047: "应交税费",
	N048: "应付利息",
	N049: "应付股利",
	N050: "其他应付款",
	N051: "一年内到期非流动负债",
	N052: "预计负债",
	N053: "递延收益",
	N054: "合同负债",
	N055: "其他流动负债",
	N056: "流动负债合计",
	N057: "长期借款",
	N058: "应付债券",
	N059: "长期应付款",
	N060: "专项应付款",
	N061: "预计负债",
	N062: "递延所得税负债",
	N063: "递延收益",
	N064: "其他非流动负债",
	N065: "非流动负债合计",
	N066: "负债合计",
	N067: "实收资本",
	N068: "资本公积",
	N069: "盈余公积",
	N070: "库存股",
	N071: "其他综合收益",
	N072: "其他权益工具",
	N073: "优先股",
	N074: "永续债",
	N075: "未分配利润",
	N076: "所有者权益合计",
	N077: "母公司股东权益",
	N078: "少数股东权益",
	N079: "负债和所有者权益合计",
	Tdate: "日期"
};

const BALANCE_FIELDS_FINANCE = {
	N001: "截止日期",
	N002: "现金及存放中央银行款项",
	N003: "存放同业款项",
	N004: "贵金属",
	N005: "拆出资金",
	N006: "交易性金融资产",
	N007: "衍生金融资产",
	N008: "买入返售金融资产",
	N009: "应收利息",
	N010: "发放贷款及垫款",
	N011: "可供出售金融资产",
	N012: "持有至到期投资",
	N013: "应收款项类投资",
	N014: "长期股权投资",
	N015: "投资性房地产",
	N016: "固定资产",
	N017: "在建工程",
	N018: "无形资产",
	N019: "商誉",
	N020: "递延所得税资产",
	N021: "其他资产",
	N022: "资产总计",
	N023: "向中央银行借款",
	N024: "同业及其他金融机构存放款项",
	N025: "拆入资金",
	N026: "交易性金融负债",
	N027: "衍生金融负债",
	N028: "卖出回购金融资产款",
	N029: "吸收存款",
	N030: "应付职工薪酬",
	N031: "应交税费",
	N032: "应付利息",
	N033: "应付债券",
	N034: "其他负债",
	N035: "负债合计",
	N036: "实收资本",
	N037: "资本公积",
	N038: "其他综合收益",
	N039: "盈余公积",
	N040: "一般风险准备",
	N041: "未分配利润",
	N042: "归属于母公司股东权益合计",
	N043: "少数股东权益",
	N044: "股东权益合计",
	N045: "负债和股东权益总计",
	Tdate: "日期"
};

function parseFinancialStatementsResult(rawData, params) {
	const rowGroups = collectFinancialRowGroups(rawData);
	if (rowGroups.length < 2) return null;
	let isFinance = false;
	const firstMetaRow = rowGroups[0]?.[0];
	if (firstMetaRow && typeof firstMetaRow === "object" && "isjr" in firstMetaRow) isFinance = String(firstMetaRow.isjr) === "1";
	let fieldMap;
	switch (params.reportType) {
		case "income":
			fieldMap = isFinance ? INCOME_FIELDS_FINANCE : INCOME_FIELDS_NON_FINANCE;
			break;
		case "cashflow":
			fieldMap = isFinance ? CASHFLOW_FIELDS_FINANCE : CASHFLOW_FIELDS_NON_FINANCE;
			break;
		case "balance":
			fieldMap = isFinance ? BALANCE_FIELDS_FINANCE : BALANCE_FIELDS_NON_FINANCE;
			break;
		default: return null;
	}
	const dataRows = (rowGroups[1] ?? []).map((row) => mapSelectedRow(row, fieldMap));
	const periodText = params.period === "quarter" ? "单季度" : "报告期";
	return {
		reportType: params.reportType,
		code: params.code,
		isFinance,
		parser: "statements",
		data: dataRows,
		summary: `${params.code} ${REPORT_NAMES[params.reportType] ?? params.reportType} (${periodText}) - ${isFinance ? "金融类" : "非金融类"} - 共 ${dataRows.length} 期数据`
	};
}

const INDUSTRY_RANK_NAMES = {
	"1": "每股收益",
	"2": "每股净资产",
	"3": "销售净利率",
	"4": "净利润增长率",
	"5": "净资产收益率"
};

const VALUATION_RANK_NAMES = {
	"1": "市盈率LYR",
	"2": "市盈率TTM",
	"3": "市净率MRQ",
	"4": "市销率TTM",
	"5": "市现率TTM"
};

function parseIndustryRankResult(rawData, params) {
	const rowGroups = collectFinancialRowGroups(rawData);
	if (rowGroups.length < 1) return null;
	const nameMap = params.reportType === "valuation_rank" ? VALUATION_RANK_NAMES : INDUSTRY_RANK_NAMES;
	const rankings = [];
	for (let i = 0; i < rowGroups.length; i += 1) {
		const rows = rowGroups[i] ?? [];
		if (rows.length === 0) continue;
		const row = rows[0];
		const category = String(row.N004 ?? i + 1);
		rankings.push({
			指标: nameMap[category] || `指标${category}`,
			公司值: toDisplayValue(row.N001, "公司值"),
			行业平均: toDisplayValue(row.N002, "行业平均"),
			排名: toDisplayValue(row.N003, "排名")
		});
	}
	return {
		reportType: params.reportType,
		code: params.code,
		parser: "industry_rank",
		data: rankings,
		summary: `${params.code} ${REPORT_NAMES[params.reportType] ?? params.reportType} - 共 ${rankings.length} 个指标`
	};
}

const SPECIAL_BANK_FIELDS = {
	Tdate: "报告期",
	N002: "资本净额",
	N003: "资本充足率",
	N004: "一级资本净额",
	N005: "一级资本充足率",
	N006: "核心一级资本净额",
	N007: "核心一级资本充足率",
	N008: "存款总额",
	N009: "贷款总额",
	N010: "存贷比例",
	N011: "重组贷款",
	N012: "逾期贷款",
	N013: "不良贷款比例",
	N014: "贷款损失准备金",
	N015: "不良贷款拨备覆盖率",
	N016: "单一最大客户贷款比例",
	N017: "最大十家客户贷款比例",
	N018: "贷款五级分类合计",
	N019: "正常类",
	N020: "关注类",
	N021: "次级类",
	N022: "可疑类",
	N023: "损失类",
	N024: "风险加权资产合计",
	N025: "信用风险",
	N026: "市场风险",
	N027: "操作风险",
	N028: "短期资产流动性比率",
	N029: "生息资产平均余额",
	N030: "计息负债平均余额",
	N031: "非利息收入占比",
	N032: "利息收入总额",
	N033: "利息支出总额",
	N034: "成本收入比",
	N035: "净利差",
	N036: "净息差"
};

const SPECIAL_SECURITIES_FIELDS = {
	Tdate: "报告期",
	N002: "净资本",
	N003: "净资本负债率",
	N004: "净资本/净资产",
	N005: "净资本/各项风险准备",
	N006: "自营权益类证券及衍生品占净资本比",
	N007: "自营固定收益类证券占净资本比",
	N008: "手续费及佣金收入",
	N009: "证券经纪业务",
	N010: "证券承销业务",
	N011: "受托资管业务",
	N012: "期货经纪业务",
	N013: "基金管理业务",
	N014: "投资咨询业务",
	N015: "财务顾问业务",
	N016: "保荐业务",
	N017: "其他业务",
	N018: "利息收入",
	N019: "金融企业往来",
	N020: "融资融券业务",
	N021: "金融资产回购",
	N022: "资金拆借业务",
	N023: "其他利息业务",
	N024: "受托管理资产总规模",
	N025: "定向资产管理业务收入",
	N026: "集合资产管理业务收入",
	N027: "专项资产管理业务收入"
};

const SPECIAL_SECURITIES_MONTHLY_FIELDS = {
	N001: "日期",
	N002: "营业收入",
	N003: "净利润",
	N004: "净资产"
};

const SPECIAL_INSURANCE_FIELDS = {
	Tdate: "报告期",
	N002: "核心资本",
	N003: "实际资本",
	N004: "最低资本",
	N005: "核心偿付能力充足率",
	N006: "综合偿付能力充足率",
	N007: "净投资收益率",
	N008: "总投资收益率",
	N009: "内涵价值",
	N010: "经调整的净资产价值",
	N011: "有效业务价值-成本前",
	N012: "有效业务价值-成本后",
	N013: "一年新业务价值-成本前",
	N014: "一年新业务价值-成本后",
	N015: "寿险市场占有率",
	N016: "寿险收入",
	N017: "传统险",
	N018: "分红险",
	N019: "万能险",
	N020: "意外及短期健康险",
	N021: "投资连结保险",
	N022: "保单继续率13个月",
	N023: "保单继续率25个月",
	N024: "退保率",
	N025: "产险市场占有率",
	N026: "产险收入",
	N027: "机动车辆保险",
	N028: "非机动车辆保险",
	N029: "短期意健险",
	N030: "产险综合成本率",
	N031: "产险综合赔付率",
	N032: "按对象投资资产合计",
	N033: "固定收益类资产",
	N034: "定期存款",
	N035: "债券投资",
	N036: "其他固定收益类",
	N037: "权益类资产",
	N038: "股票",
	N039: "基金",
	N040: "长期股权投资",
	N041: "其他权益类",
	N042: "不动产类资产",
	N043: "现金及现金等价物",
	N044: "其他金融资产",
	N045: "按目的投资资产合计",
	N046: "公允价值计量金融资产",
	N047: "可供出售金融资产",
	N048: "持有至到期投资",
	N049: "贷款和应收款项",
	N050: "长期股权投资",
	N051: "其他"
};

function detectSpecialSubtype(firstRow) {
	if ("N048" in firstRow || "N051" in firstRow) return "insurance";
	if ("N036" in firstRow || "N035" in firstRow || "N034" in firstRow) return "bank";
	if ("N027" in firstRow && "N024" in firstRow && "N008" in firstRow) return "securities";
	return "unknown";
}

function parseSpecialResult(rawData, params) {
	const rowGroups = collectFinancialRowGroups(rawData);
	const primaryRows = rowGroups[0] ?? [];
	if (primaryRows.length === 0) return null;
	const subtype = detectSpecialSubtype(primaryRows[0]);
	const fieldMap = subtype === "bank" ? SPECIAL_BANK_FIELDS : subtype === "securities" ? SPECIAL_SECURITIES_FIELDS : subtype === "insurance" ? SPECIAL_INSURANCE_FIELDS : { Tdate: "报告期" };
	const indicators = primaryRows.map((row) => subtype === "unknown" ? mapSelectedRowPreserveUnknown(row, fieldMap) : mapSelectedRow(row, fieldMap));
	const result = {
		reportType: params.reportType,
		code: params.code,
		parser: "special",
		subtype,
		data: indicators,
		summary: subtype === "unknown" ? `${params.code} 专项指标 - 未识别金融子类型，保留原始字段` : `${params.code} 专项指标 - ${subtype === "bank" ? "银行类" : subtype === "securities" ? "证券类" : "保险类"} - 共 ${indicators.length} 期数据`
	};
	if (subtype === "securities" && rowGroups.length > 1) result.monthlyData = (rowGroups[1] ?? []).map((row) => mapSelectedRow(row, SPECIAL_SECURITIES_MONTHLY_FIELDS));
	return result;
}

function parseValuationHistoryResult(rawData, params) {
	const rows = collectFinancialRows(rawData);
	if (rows.length === 0) return null;
	const series = rows.map((row) => ({
		tradeDate: String(row.N002 ?? ""),
		value: toDisplayValue(row.N008, "value")
	}));
	return {
		reportType: params.reportType,
		code: params.code,
		parser: "valuation_history",
		metric: params.valuationMetric,
		timeRange: params.timeRange,
		data: series.map((item) => ({
			交易日: item.tradeDate,
			数值: item.value
		})),
		series,
		summary: `${params.code} ${params.valuationMetric} 估值历史 - ${params.timeRange} - 共 ${series.length} 条`
	};
}

function parseFinancialsResult(rawData, params) {
	if ([
		"income",
		"cashflow",
		"balance"
	].includes(params.reportType)) return parseFinancialStatementsResult(rawData, params);
	if (["industry_rank", "valuation_rank"].includes(params.reportType)) return parseIndustryRankResult(rawData, params);
	if (params.reportType === "special") return parseSpecialResult(rawData, params);
	if (params.reportType === "business") return parseBusinessResult(rawData, params);
	if (params.reportType === "valuation_history") return parseValuationHistoryResult(rawData, params);
	if (params.reportType === "employee_structure") return parseEmployeeStructureResult(rawData, params);
	if (params.reportType === "employee_efficiency") return parseEmployeeEfficiencyResult(rawData, params);
	return null;
}

function transformFinancialsPreset(preset, rawData, request) {
	const code = asOptionalString(String(request.code ?? "")) ?? "";
	const fixedTag = asOptionalString(String(request.fixedTag ?? ""));
	const extra = asOptionalString(String(request.extra ?? ""));
	const extraOne = asOptionalString(String(request.extraOne ?? ""));
	const extraTwo = asOptionalString(String(request.extraTwo ?? ""));
	let params;
	switch (preset) {
		case "income_statement":
			params = {
				reportType: "income",
				code,
				period: fixedTag === "00102" ? "quarter" : "report"
			};
			break;
		case "cashflow_statement":
			params = {
				reportType: "cashflow",
				code,
				period: fixedTag === "00102" ? "quarter" : "report"
			};
			break;
		case "balance_sheet":
			params = {
				reportType: "balance",
				code
			};
			break;
		case "industry_rank":
			params = {
				reportType: "industry_rank",
				code,
				reportDate: extra
			};
			break;
		case "valuation_rank":
			params = {
				reportType: "valuation_rank",
				code,
				reportDate: extra
			};
			break;
		case "financial_sector_indicators":
			params = {
				reportType: "special",
				code,
				reportDate: extra
			};
			break;
		case "business_composition":
			params = {
				reportType: "business",
				code,
				reportDate: extra
			};
			break;
		case "valuation_history":
			params = {
				reportType: "valuation_history",
				code,
				timeRange: extraOne,
				valuationMetric: extraTwo
			};
			break;
		case "employee_structure":
			params = {
				reportType: "employee_structure",
				code
			};
			break;
		case "employee_efficiency":
			params = {
				reportType: "employee_efficiency",
				code
			};
			break;
		default: return;
	}
	const parsed = parseFinancialsResult(rawData, params);
	if (!parsed) return;
	const tables = [];
	if (parsed.parser === "business") {
		const categories = Array.isArray(parsed.categories) ? parsed.categories : [];
		const itemsByCategory = parsed.itemsByCategory ?? {};
		const detailsByCategory = parsed.detailsByCategory ?? {};
		if (categories.length > 0) tables.push({
			name: "categories",
			rows: categories.map((row) => normalizeParsedRow(row)),
			layout: "table"
		});
		const itemRows = Object.values(itemsByCategory).flat();
		if (itemRows.length > 0) tables.push({
			name: "items",
			rows: itemRows.map((row) => normalizeParsedRow(row)),
			layout: "table"
		});
		const detailRows = Object.values(detailsByCategory).flat();
		if (detailRows.length > 0) tables.push({
			name: "details",
			rows: detailRows.map((row) => normalizeParsedRow(row)),
			layout: "table"
		});
	} else {
		tables.push({
			name: parsed.parser ?? preset,
			rows: Array.isArray(parsed.data) ? parsed.data.map((row) => normalizeParsedRow(row)) : [],
			layout: "table"
		});
		if (Array.isArray(parsed.monthlyData) && parsed.monthlyData.length > 0) tables.push({
			name: "monthly_data",
			rows: parsed.monthlyData.map((row) => normalizeParsedRow(row)),
			layout: "table"
		});
	}
	return {
		parser: parsed.parser ?? String(preset),
		summary: parsed.summary,
		tables
	};
}

export function createFinancialsPresetTransform(preset) {
	return (rawData, request) => transformFinancialsPreset(preset, rawData, request);
}

export const EARNINGS_WARNING_RESULT_SET_SPECS = [{
	name: "earnings_warning",
	index: 0,
	fieldMap: {
		N001: "report_period",
		N002: "forecast_type",
		N003: "forecast_profit_10k",
		N003_1: "profit_lower_10k",
		N003_2: "profit_upper_10k",
		N004: "profit_change_pct",
		N004_1: "change_lower_pct",
		N004_2: "change_upper_pct",
		N005: "forecast_count",
		N006: "is_warning",
		N007: "latest_forecast_date"
	},
	headers: [
		"报告期",
		"预告类型",
		"预告净利润(万元)",
		"净利润下限(万元)",
		"净利润上限(万元)",
		"净利润变化幅度(%)",
		"变化下限(%)",
		"变化上限(%)",
		"预告次数",
		"是否预警",
		"最新预告日"
	],
	layout: "table",
	maxRows: 50
}];

export function buildEarningsWarningSummary(tables) {
	const rowCount = tables[0]?.rows.length ?? 0;
	const reportPeriod = String(getFirstRowValue(tables[0], "reportPeriod") ?? "").trim();
	const latestForecastDate = String(getFirstRowValue(tables[0], "latestForecastDate") ?? "").trim();
	const parts = nonEmptyParts([
		reportPeriod ? `报告期 ${reportPeriod}` : void 0,
		latestForecastDate ? `最新预告日 ${latestForecastDate}` : void 0,
		rowCount > 0 ? `记录 ${rowCount} 条` : void 0
	]);
	return parts.length > 0 ? parts.join(" | ") : void 0;
}
