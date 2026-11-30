# awesome-tdx-finance-toolbox 多宿主架构设计

1.0.0 从同一份运行时构建四种宿主安装包，并保留现有 OpenClaw 和独立 MCP 入口。仓库与项目名为 `awesome-tdx-finance-toolbox`，服务 ID 为 `tdx-finance-mcp`，8 个工具沿用既有 `tdx_*` 名称。[中文安装指南](../README.zh-CN.md) · [English installation guide](../README.md) · [版本与迁移说明](versioning.md)

## 从 v3.4.2 迁移了什么

基线提交 `8376f6b` 将工具和解析集中在 `index.js`。旧 stdio 桥通过模拟 OpenClaw 收集工具，导致离线目录工具把调用 ID 当作筛选参数。旧版 npm 包也漏发了 stdio 入口。现在两个调用方直接使用同一工厂，npm 包含服务入口和运行依赖。分组回归用例要求 `tdx_index_list` 返回 100 个指数，而指定 `宽基规模` 时仅返回该分组的 50 个指数。[工具工厂](../src/tools/index.js) · [协议入口](../src/mcp/stdio.mjs) · [契约测试](../tests/runtime.test.mjs)

48 个技能统一以目录名作为 frontmatter 名称；迁移前有 45 个名称与目录不同。原中文名称与触发描述保留在技能文本或展示信息中。脚本、模板和参考资料随技能打包。[技能源目录](../skills/)

## 源码与产物

```text
awesome-tdx-finance-toolbox/
├── src/
│   ├── tdx/                 # 通达信请求、认证、F10 路由、解析和固化目录
│   ├── tools/               # 8 个工具的定义、执行函数和 createTools(config)
│   └── mcp/                 # stdio 生命周期、对外 schema 与结果映射
├── skills/<skill-id>/       # SKILL.md、脚本、模板与参考资料
├── adapters/
│   ├── codex/
│   ├── claude-code/
│   ├── dsh/
│   ├── antigravity/
│   └── openclaw/
├── assets/                  # 项目 Logo 源文件
├── scripts/                 # 构建、打包、校验
├── tests/                   # 工具、协议、安装包及宿主测试
├── docs/                    # 架构和使用文档
└── dist/                    # 可安装产物
```

四个新增宿主通过各自安装包启动同一份 stdio 服务。`src/mcp/` 与 `adapters/openclaw/` 都依赖 `src/tools/`，工具依赖 `src/tdx/`。据此，行情解析在 TDX 层修一次即可覆盖各宿主；宿主改了清单格式，只需调整该适配器。迁移期保留根目录的 `index.js`、`mcp-stdio.mjs` 和 OpenClaw 清单，使已有启动配置继续有效。原有联网探针和历史报告位于 `tests/`。

## 工具工厂与调用契约

`createTools(config)` 为当前服务实例绑定配置，返回 8 个工具描述。每个描述含稳定的工具名、说明、输入定义和执行函数。创建和列举工具可离线运行。执行函数的内部签名是 `execute(args, callContext)`，其中 `args` 是业务输入，`callContext` 承载调用 ID、取消信号和可选进度回调。

| 调用方 | 负责的映射 |
|---|---|
| MCP stdio | 把 `tools/call` 的 `params.arguments` 传给 `args`；单独传调用上下文。继续为严格客户端提供 object 根 schema，并保留 F10 大 schema 的精简逻辑。协议写 stdout，日志写 stderr。 |
| OpenClaw | 把宿主 `execute(callId, params, signal, onUpdate)` 的第二个参数传给 `args`，其余字段进入调用上下文。保留原调用方使用的文本结果和 `details`。 |
| TDX 工具 | 保持代码前导零、市场号、周期和复权参数的既有语义；分别处理上游业务错误、传输失败和有效空表。F10 的路由、preset 及 raw 模式在固定响应上做回归。 |

运行时沿用 JavaScript ESM 和 TypeBox。F10 按域保留了路由、preset 和解析规则。stdio 服务优先读取 `TDX_API_TOKEN`，其次是 `TDX_API_KEY`；OpenClaw 优先读取插件的 `tdxApiToken`，其次是 `TDX_API_KEY`。没有凭据时请求仍可发出，上游决定数据是否可访问。

## 安装、MCP 启动与技能发现

构建生成三种交付物，包括包含工具和技能的原生插件、可独立配置的 stdio 服务，以及可以按目录单独安装的技能。原生包从同一版本构建，携带运行入口和所需的 JavaScript 依赖。宿主适配器负责从安装位置定位这些文件。独立技能把所需工具、脚本依赖和受支持的运行模式写入说明。

| 目标宿主 | 原生包的职责 | 如何发现技能 |
|---|---|---|
| Codex | 生成适用于目标 CLI 的插件清单、市场索引和 stdio 启动配置 | 插件内的 `skills/`，保留已有的 `agents/openai.yaml` 展示信息。[插件打包](https://developers.openai.com/plugins/build/plugins) |
| Claude Code | 生成 `.claude-plugin/plugin.json` 与 `.mcp.json`，通过插件根目录定位服务 | 插件内的 `skills/`，验收时记录宿主生成的带命名空间的名称。[插件清单](https://code.claude.com/docs/en/plugins/manifest-reference) |
| DeepSeek Harness | 构建声明 `dsh.bundle` 的包，通过 Cordis patch 在指定 profile 配置 MCP client，追加包内技能根目录 | 检查所选 profile 的技能发现；首轮覆盖 web 和 headless。[插件包](https://deepseek-harness.github.io/deepseek-harness/en/develop/basic/publish) · [技能发现](https://deepseek-harness.github.io/deepseek-harness/en/reference/subsystems/skills) |
| Antigravity CLI | 生成 `plugin.json` 和 `mcp_config.json`，用插件根目录定位服务，校验清单后实际安装 | 从包内的 `skills/` 载入；脚本输出写入可写目录。[插件构建](https://antigravity.google/docs/build-plugins/) |
| OpenClaw | 保留插件 ID、清单和现有注册入口，把执行委托给工厂 | 用现有安装路径回归旧技能的中文触发方式。[现有清单](../openclaw.plugin.json) |

构建流程从同一份源文件生成不同宿主所需的目录结构。打包时校验入口、依赖、参考资料和图标都在包内。版本取自根包清单，工具数取自注册表，技能数取自该发行包的实际目录。宿主带入的限定工具名只在适配和验收时处理。Logo 源文件遵循 [仓库约定](../AGENTS.md)。

## 技能迁移与脚本运行

使用目录名作稳定 ID。例如，`tdx-company-info` 的 frontmatter 名称改成目录名，保留“查询公司信息”作为用户可见标题和中文触发语。每个技能保留一个源目录，其脚本和规则表随包复制。共享技能正文以逻辑工具名引用 `tdx_api_data` 等工具。发布时校验全部 48 个目录；公司信息用于贯通宿主、技能和 F10 的验收。

| 代表技能 | 单独验证的行为 |
|---|---|
| 公司信息 | 中文问题能触发包内技能，调用 F10 公司概要，并返回对应证券的实际业务字段。 |
| 盘中跟踪 | 从插件安装目录以外的工作目录启动，仍能找到随技能安装的 Node.js 指标脚本。 |
| OBV+MA 和“一进二” | 分别记录云端 Python 模式与 Windows 本地终端模式的依赖。验证 Token 能传到运行脚本的进程、终端路径可配置、输出目录可写，升级后历史输出仍可读取。 |

每个技能分别记录发现结果与功能执行结果。本地 TQ 模式的支持结论要来自具备对应终端与 Python 依赖的机器。缺少该环境时，可以先公布同一技能已验证的云端模式。

## 构建和验证

运行 `npm ci`、`npm run check`、`npm test`、`npm run build` 和 `npm run test:packages`。构建在临时目录组装全部内容，npm 打包成功后替换 `dist/`。构建失败时保留上一版完整产物。四端适配器各自提供宿主所需的清单，运行时版本来自根包清单。[构建脚本](../scripts/build.mjs)

离线安装测试把三个目录形式的原生包复制到包含空格的临时路径，按各宿主清单解析入口。另用空 npm 缓存离线安装 DSH 和独立 MCP 的 tarball。每种产物均需与技能源文件一致，并从安装位置完成 MCP 握手、工具列举和指数分组查询。[安装包测试](../tests/packaging/installed.test.mjs)

### 1.0.0 测试范围

本轮离线产物测试覆盖 Codex、Claude Code、DeepSeek Harness、Antigravity CLI 和独立 npm MCP 五种安装载荷。五种载荷均通过安装位置的 stdio 握手，服务报告版本 1.0.0。宿主原生安装、技能发现和宿主工具调用按[原生宿主验收指南](../tests/hosts/README.md)逐端复查。

隔离 npm 项目从历史 3.4.2（提交 `8376f6b`）显式安装本地 1.0.0，再重复安装 1.0.0 并卸载。安装、迁移和重装核对 npm 包清单、OpenClaw 清单及消费项目锁文件的版本，并检查 `tdx-finance-mcp` 服务 ID、8 个工具和 48 个技能。卸载清除了项目依赖和锁文件条目，研究文件仍可访问。

Windows 本地通达信 TQ 模式需在对应终端和 Python 环境中单独验收。上游访问权限及数据可用性按具体路由和运行环境记录。

### 历史宿主验收记录（3.5.0 本地构建）

以下结果来自此前标记为 3.5.0 的本地构建。各宿主使用隔离配置和空项目。查询用例为无 Token 的指数全量、分组，以及以代码 `000001`、标签 `gsgy` 调用 F10 的公司概要。模型自动选技能和显式调用的结果分开记录。

| 宿主 | 插件及技能 | 工具调用经过的路径 |
|---|---|---|
| Codex CLI 0.167.0 | 本地市场安装成功，宿主列出 48 个技能，company-info 已启用 | Codex app-server 的宿主工具接口实际列出 8 个工具，返回 100/50 条指数及平安银行主营业务 |
| Claude Code 2.1.308 | 本地市场安装成功，宿主识别技能；以带命名空间的技能命令加载公司信息指引 | Claude CLI 连接已安装插件。使用本机测试模型端点发出确定性的工具调用，实际插件返回 100/50 条指数和真实 F10 数据 |
| DSH 0.2.2-rc.5 | web 与 headless 分别从 tarball 安装，两种 profile 均发现 48 个技能并加载 company-info | 各自的宿主工具注册表实际执行调用，返回 100/50 条指数及真实 F10 公司概要 |
| Antigravity CLI 1.5.1、1.5.20 | 严格清单校验和干净安装通过；宿主报告 48 个技能与 1 个 MCP 服务 | 从已安装包的 MCP 入口取得 100/50 条指数及真实 F10 公司概要；在干净账号环境中，模型会话需要 Google 登录 |
| OpenClaw 2026.11.12 | 本地链接与托管安装均通过，宿主注册 8 个工具，公司信息技能可见 | Gateway 工具接口返回 100/50 条指数；固定响应验证请求路由与解析，匿名真实 F10 请求也返回 HTTP 200 和非空主营业务字段 |

隔离 npm 项目还验证了从 3.4.2 更新到 3.5.0、重复安装和卸载。升级后旧 OpenClaw 入口继续返回 8 个工具，研究目录中的用户文件在卸载后仍存在。

### 历史匿名上游探测

在未设置 `TDX_API_TOKEN` 和 `TDX_API_KEY` 的环境中，平安银行的行情快照、三根日 K、代码检索、F10 公司概要，以及银行股筛选和市盈率指标查询都返回了有效数据。两个本地目录工具同时通过。该结果对应当时的网络环境和具体查询。上游拒绝授权时可再提供凭据，宿主模型的登录要求由各宿主决定。

以 `000001` 运行仓库的完整依赖探针，48 个技能中，43 个通过了探针能识别的数据依赖，2 个因部分 F10 路由不可用而部分通过（分红融资和交易信息），另有 3 个脚本型技能需要独立验证。云端 OBV 个股诊断与一进二选股请求另行进行了匿名实测。这组依赖结果不能直接作为 48 次自然语言工作流执行记录。
