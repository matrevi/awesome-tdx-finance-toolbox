# awesome-tdx-finance-toolbox 测试说明

本目录收录仓库的离线回归、构建产物测试和联网探针。

## 离线回归与构建产物

在仓库根目录使用 Node.js 22.16.0 或更高版本运行。

```bash
npm install
npm run check
npm test
npm run build
npm run test:packages
```

`npm test` 验证共享工具工厂、OpenClaw 回调、stdio 握手及固定响应上的 F10 和行情参数。测试使用内置目录和本地模拟服务，无需上游或 TDX Token。

`npm run build` 生成 `dist/` 下的发布产物。随后运行 `npm run test:packages`，从临时目录验证 Codex、Claude Code 和 Antigravity 的插件内容及 stdio 启动，并离线安装 npm 和 DeepSeek Harness 的压缩包。宿主实际安装、技能发现和策略执行分别验收。每次修改源码或技能后重新构建再验证产物。

## 联网探针

`run-tests.mjs` 直接加载 `../index.js`（兼容入口，转发到 `adapters/openclaw/index.js`），用一个 mock 的 OpenClaw `api`
注册插件、拿到 8 个工具的 `execute`，然后：

- **Phase A**：调用 6 个联网工具（行情、K线、代码检索、选股、指标、F10）以及 2 个离线目录工具。
- **Phase B**：扫描 `../skills/*/SKILL.md`，自动提取每个技能引用的工具名和 F10 `(entry, fixedTag)`。
- **Phase C**：对去重后的 F10 组合逐一探测（通过 `tdx_api_data`）。
- **Phase D**：扫描当前 48 个技能的可识别数据依赖，按探测结果标记为 ✅可用 / 🟡部分可用 / ❌不可用，并写出报告。

状态分类会识别通达信的错误码：`E|-7201/-7202`（模块未注册）、`-1005`（参数错误）、
`401 need login`、`S1404x`、`503`、`ErrorId!=0` 等。

## 运行前提

- Node.js ≥ 22.16.0
- 已安装依赖：在仓库根目录执行 `npm install`
- 能访问 `tdxhub.icfqs.com:7615` 与 `ai.icfqs.com:8965`（公司网络/防火墙需放行）
- 可匿名探测。检测到上游鉴权错误时配置有效的 `TDX_API_KEY` 或 `TDX_API_TOKEN`。

## 运行

```bash
# 1) 安装依赖（在仓库根目录）
npm install

# 2) 按需设置 Token
# Linux/Mac:
export TDX_API_KEY="你的TDX_TOKEN"
# Windows PowerShell:
$env:TDX_API_KEY="你的TDX_TOKEN"

# 3) 跑测试（默认标的 000001 平安银行，深市）
node tests/run-tests.mjs

# 其它用法
node tests/run-tests.mjs --code 600519 --setcode 1   # 换沪市标的（贵州茅台）
node tests/run-tests.mjs --skip-f10                   # 只测 8 个工具，跳过 F10 矩阵
```

## 产出

- 控制台：逐项 ✅/❌ 结果 + 小结
- `tests/test-report.json`：结构化结果（便于二次处理）
- `tests/test-report.md`：可读报告（工具表 / F10 矩阵 / 技能可用性表）

## 说明

- Phase C 的 `(entry, fixedTag)` 来自对技能文档的就近配对提取，个别组合可能不是该 entry
  的标准 fixedTag；这种情况通常返回 `-1005 参数错误`，属正常的探测噪声，不影响对“entry 是否可达”的判断。
- 技能可用性按“其依赖的工具与 F10 entry 是否全部通过”来判定；entry 级别命中即视为该数据可达。
- 已提交的报告是迁移前的历史快照。重跑探针会覆盖报告。Phase D 仅按技能正文可识别的数据依赖归类，宿主发现与策略脚本执行需要单独验收。
