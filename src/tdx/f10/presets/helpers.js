import { normalizeParsedTable } from "../domains/shared.js";

export function buildTransformedFromParsed(parser, parsed) {
	if (!parsed || !Array.isArray(parsed.tables) || parsed.tables.length === 0) return;
	return {
		parser,
		summary: parsed.summary,
		tables: parsed.tables.map((table) => normalizeParsedTable(table)),
		hitCache: parsed.hitCache,
		errorCode: parsed.errorCode
	};
}
