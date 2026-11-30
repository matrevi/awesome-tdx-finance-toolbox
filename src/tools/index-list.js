import { Type } from "@sinclair/typebox";
import { MAJOR_INDICES } from "../tdx/catalog/index-list.js";

export const TDX_INDEX_LIST_TOOL_DESCRIPTION = `获取主要指数清单（100 个，固化自通达信"主要指数"模块）。
返回 code/setcode/name/exchange/group；group 可选: 宽基规模|创业系|科创系|风格|红利|策略加权|区域|本地特色。
配合 tdx_quotes / tdx_kline 按 code+setcode 逐只取数，可在无本地终端环境下完成指数全量监控。`;

export const TdxIndexListToolSchema = Type.Object({
	group: Type.Optional(Type.String({ description: "分组过滤，可选值: 宽基规模/创业系/科创系/风格/红利/策略加权/区域/本地特色" }))
}, { additionalProperties: false });

export function executeTdxIndexListTool(_context) {
	return async (params) => {
		const g = typeof params?.group === "string" ? params.group.trim() : "";
		const list = g !== "" ? MAJOR_INDICES.filter((i) => i.group === g) : MAJOR_INDICES;
		const header = `主要指数清单: ${list.length}/${MAJOR_INDICES.length} 个` + (g !== "" ? `（分组: ${g}）` : "");
		const text = header + "\n" + list.map((i) => `${i.code}.${i.exchange} ${i.name} [${i.group}]`).join("\n");
		return { content: [{ type: "text", text }], details: list };
	};
}
