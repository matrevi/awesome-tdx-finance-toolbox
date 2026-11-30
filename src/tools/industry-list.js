import { Type } from "@sinclair/typebox";
import { INDUSTRY_LIST } from "../tdx/catalog/industry-list.js";

export const TDX_INDUSTRY_LIST_TOOL_DESCRIPTION = `获取通达信行业板块目录（研究行业一/二/三级，共 503 个，固化自终端 market=16/17/18，2026-10-24）。
返回 code/setcode/name/exchange/level；level 参数 "1"/"2"/"3"/"all"（默认 all），search 参数按名称子串过滤。
全部为 881xxx.SH；配合 tdx_quotes / tdx_kline 按 code+setcode=1 逐只取数（云端已验证支持 881 行业指数）。`;

export const TdxIndustryListToolSchema = Type.Object({
	level: Type.Optional(Type.String({ description: "行业层级: 1=一级 2=二级 3=三级 all=全部(默认)" })),
	search: Type.Optional(Type.String({ description: "名称子串过滤，如 \"煤炭\"、\"机器人\"" }))
}, { additionalProperties: false });

export function executeTdxIndustryListTool(_context) {
	return async (params) => {
		const lv = typeof params?.level === "string" && params.level.trim() !== "" ? params.level.trim() : "all";
		const kw = typeof params?.search === "string" ? params.search.trim() : "";
		let list = INDUSTRY_LIST;
		if (lv !== "all") list = list.filter((i) => String(i.level) === lv);
		if (kw !== "") list = list.filter((i) => i.name.includes(kw));
		const header = `行业板块目录: ${list.length}/${INDUSTRY_LIST.length} 个` + (lv !== "all" ? `（层级: L${lv}）` : "") + (kw !== "" ? `（搜索: ${kw}）` : "");
		const text = header + "\n" + list.map((i) => `${i.code}.${i.exchange} ${i.name} [L${i.level}]`).join("\n");
		return { content: [{ type: "text", text }], details: list };
	};
}
