import { readEnvVar } from "../../src/tdx/config.js";
import { createTools } from "../../src/tools/index.js";

const TDX_FINANCE_PLUGIN_CONFIG_SCHEMA = {
	type: "object",
	additionalProperties: false,
	properties: {
		tdxApiToken: {
			type: "string",
			title: "TDX API Token",
			description: "TDX API token. When configured, the plugin sends it in the HTTP header `token: <tdx-api-token>` for all tool requests. If unset, the plugin falls back to the `TDX_API_KEY` environment variable when available."
		},
		apiEndpoint: {
			type: "string",
			title: "API Endpoint",
			description: "Optional endpoint override for TDX API requests."
		}
	}
};

function resolveTdxApiToken(config) {
	const value = config?.tdxApiToken;
	if (typeof value === "string" && value.trim()) return value.trim();
	return readEnvVar("TDX_API_KEY");
}

const plugin = {
	id: "tdx-finance-mcp",
	name: "TDX Finance MCP",
	description: "TDX finance data plugin.",
	configSchema: TDX_FINANCE_PLUGIN_CONFIG_SCHEMA,
	register(api) {
		api.logger.info("tdx-finance-mcp: registering plugin...");
		const apiEndpoint = api.pluginConfig?.apiEndpoint;
		const context = {
			logger: api.logger,
			tdxApiToken: resolveTdxApiToken(api.pluginConfig),
			apiEndpoint: typeof apiEndpoint === "string" ? apiEndpoint.trim() : undefined
		};
		for (const { execute, ...tool } of createTools(context)) {
			api.registerTool({
				...tool,
				execute: (callId, params, signal, onUpdate) => execute(params, { callId, signal, onUpdate })
			});
			api.logger.info(`tdx-finance-mcp: registered tool: ${tool.name}`);
		}
	}
};

export default plugin;
