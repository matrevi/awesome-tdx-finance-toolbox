# Versioning / 版本规则

The first version of `awesome-tdx-finance-toolbox` is **1.0.0**. All host distributions share the root `package.json` version. A compatible fix increments PATCH, a compatible feature increments MINOR, and a breaking change increments MAJOR. Use plain numbers such as `1.0.1` in manifests and a lowercase `v` for the corresponding Git tag, such as `v1.0.1`.

## 版本起点与旧用户迁移

本仓库从 **1.0.0** 起算。旧仓库的变更保留在[变更日志](../CHANGELOG.md)的历史区。旧版 `3.4.2` 是迁移基线，重构期间使用过的 `3.5.0` 是本地构建编号。npm 包名 `@tdx/tdx-finance-mcp`、MCP 服务 ID `tdx-finance-mcp` 和已有的 `tdx_*` 工具名继续沿用。

已有 npm 安装若固定为 `^3.4.2`，版本范围不会选中 `1.0.0`。在原先安装该依赖的项目中显式安装新 tarball，例如 `npm install /absolute/path/to/dist/tdx-tdx-finance-mcp-1.0.0.tgz`。随后通过 MCP 的 `initialize` 检查 `serverInfo.version`。各宿主插件的安装命令见[中文安装指南](../README.zh-CN.md)。

## 怎样决定下一版

| 改动对使用者的影响 | 版本变化 | 本项目中的例子 |
|---|---|---|
| 修复现有功能，保持调用方式和约定的结果格式 | 补丁号，`1.0.0 → 1.0.1` | 修复 `tdx_quotes` 证券代码补零、修正技能说明或补齐安装包漏掉的脚本 |
| 增加功能，旧配置和调用仍然有效 | 次版本号，`1.0.1 → 1.1.0` | 增加一个工具、技能、宿主适配器，或增加默认行为兼容的可选参数 |
| 现有用户必须修改调用、配置或运行环境 | 主版本号，`1.4.2 → 2.0.0` | 删除或重命名既有工具或技能 ID、增加必填参数、改变公开字段含义，或停止支持此前承诺的宿主或 Node.js 版本 |

一次发版含多项改动时取影响最大的一档。主版本递增时后两位归零，次版本递增时补丁号归零。只改仓库内的说明或测试可以随下次发布记录；若需要重新分发已经发布的包，即便只修正其中的文档，也要使用新版本号。

## 发布时同步什么

1. 在根 `package.json` 设置本次版本，更新 `package-lock.json` 顶层及 `packages[""].version`，并同步 `openclaw.plugin.json` 的 `version`。构建开始时会检查这三个值与根清单一致。
2. 在[变更日志](../CHANGELOG.md)顶部记录版本和用户可见的改动。若有破坏性变更，列出旧用法与迁移步骤。同步两个 README 里的安装包文件名，以及引用当前版本的示例。
3. 运行 `npm ci`、`npm run check`、`npm test`、`npm run build` 和 `npm run test:packages`。构建从根版本生成各宿主清单和 tarball。安装包测试会启动 MCP，核对握手返回的版本。
4. 正式发布时用小写 `v` 加完整版本创建 Git 标签，例如 `v1.0.0`，并分发同次构建的产物。已发布的标签与包内容保持对应，修正后重新发版。

MCP 的 `protocolVersion` 表示协议修订日期。宿主 CLI 版本、DSH 的 `engines` 兼容范围、依赖版本和历史数据快照也各自独立，只在相应契约或数据发生变化时更新。
