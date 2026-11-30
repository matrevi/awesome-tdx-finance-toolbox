import { spawnSync } from "node:child_process";
import { mkdirSync, renameSync, rmdirSync } from "node:fs";
import { chmod, copyFile, cp, mkdir, mkdtemp, readdir, readFile, writeFile, rm } from "node:fs/promises";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { build } from "esbuild";

const root = fileURLToPath(new URL("../", import.meta.url));
const dist = join(root, "dist");
const manifest = await readJson(join(root, "package.json"));
const [lock, openclaw] = await Promise.all([
  readJson(join(root, "package-lock.json")),
  readJson(join(root, "openclaw.plugin.json")),
]);
for (const [field, version] of [
  ["package-lock.json version", lock.version],
  ['package-lock.json packages[""].version', lock.packages?.[""]?.version],
  ["openclaw.plugin.json version", openclaw.version],
]) {
  if (version !== manifest.version) {
    throw new Error(`${field} must match package.json version ${manifest.version} (found ${version ?? "missing"})`);
  }
}
const project = "awesome-tdx-finance-toolbox";
const homepage = manifest.homepage.replace(/#readme$/, "");
const metadata = {
  name: project,
  version: manifest.version,
  description: manifest.description,
  author: { name: manifest.author },
  homepage,
  repository: homepage,
  license: manifest.license,
  keywords: manifest.keywords,
};
const runtime = "src/mcp/stdio.mjs";
const skillRoot = join(root, "skills");
const skillIds = [];

for (const entry of await readdir(skillRoot, { withFileTypes: true })) {
  if (!entry.isDirectory() || entry.name.startsWith(".")) continue;
  const skillPath = join(skillRoot, entry.name, "SKILL.md");
  const skill = await readFile(skillPath, "utf8");
  const header = skill.match(/^---\r?\n([\s\S]*?)\r?\n---\r?\n/)?.[1];
  if (header?.match(/^name:\s*(\S+)\s*$/m)?.[1] !== entry.name) {
    throw new Error(`Skill name must match its directory in ${skillPath}`);
  }
  skillIds.push(entry.name);
}
if (!skillIds.length) throw new Error("No skills to distribute");

const bundled = await build({
  absWorkingDir: root,
  entryPoints: [runtime],
  bundle: true,
  platform: "node",
  target: "node22",
  format: "esm",
  legalComments: "eof",
  write: false,
});

const stage = await mkdtemp(join(root, ".tdx-dist-"));
const output = join(stage, "output");
let preserveStage = false;
try {
  await buildPackages(output);
  publish(output);
  console.log(`Built ${project} ${manifest.version} with ${skillIds.length} skills in ${dist}`);
} finally {
  if (!preserveStage) await rm(stage, { recursive: true, force: true });
}

async function buildPackages(output) {
  await mkdir(output);
  const distSkills = join(output, "skills");
  await mkdir(distSkills);
  for (const id of skillIds) {
    await cp(join(skillRoot, id), join(distSkills, id), {
      recursive: true,
      filter: (source) => {
        const name = basename(source);
        return ![".DS_Store", "__pycache__"].includes(name) && !name.endsWith(".pyc");
      }
    });
  }

  const assetSource = join(root, "assets");
  const assets = await readdir(assetSource).catch((error) => {
    if (error.code !== "ENOENT") throw error;
    return [];
  });
  const logo = assets.find((name) => /^[a-z0-9-]+-logo-icon\.(svg|png|jpeg|jpg|webp)$/.test(name));

  async function copyShared(destination) {
    await mkdir(join(destination, "src/mcp"), { recursive: true });
    const runtimeTarget = join(destination, runtime);
    await writeFile(runtimeTarget, bundled.outputFiles[0].contents);
    await chmod(runtimeTarget, 0o755);
    await cp(distSkills, join(destination, "skills"), { recursive: true });
    await copyFile(join(root, "LICENSE"), join(destination, "LICENSE"));
    await copyFile(join(root, "node_modules/@sinclair/typebox/license"), join(destination, "LICENSE.typebox"));
    await writeFile(join(destination, "README.md"), `# TDX Finance Toolbox

English · [简体中文](README.zh-CN.md)

This plugin bundles TongDaXin A-share data tools and ${skillIds.length} research skills. Start the bundled MCP server with Node.js 22.16 or later. You can try the index catalog offline and query live data anonymously. If an upstream route requires a credential, provide a TDX token in the host environment. [Installation and configuration](${homepage}#readme)
`);
    await writeFile(join(destination, "README.zh-CN.md"), `# TDX Finance Toolbox

[English](README.md) · 简体中文

本插件包含通达信 A 股数据工具和 ${skillIds.length} 个投研技能。运行内置 MCP 服务需要 Node.js 22.16 或更高版本。指数目录可离线查询，联网接口可先匿名调用。若上游路由需要授权，再通过宿主环境提供通达信凭据。[安装与配置说明](${homepage}/blob/main/README.zh-CN.md)
`);
    if (logo) {
      await mkdir(join(destination, "assets"), { recursive: true });
      await copyFile(join(assetSource, logo), join(destination, "assets", logo));
    }
  }

  for (const [host, pluginFile, mcpFile, catalogFile] of [
    ["codex", ".codex-plugin/plugin.json", ".mcp.json", ".agents/plugins/marketplace.json"],
    ["claude-code", ".claude-plugin/plugin.json", ".mcp.json", ".claude-plugin/marketplace.json"],
    ["antigravity", "plugin.json", "mcp_config.json"],
  ]) {
    const source = join(root, "adapters", host);
    const marketplace = join(output, host);
    const destination = join(marketplace, "plugins", project);
    await copyShared(destination);
    await writeJson(join(destination, "package.json"), {
      name: project,
      version: manifest.version,
      type: "module",
      engines: manifest.engines,
    });
    const plugin = { ...metadata, ...await readJson(join(source, pluginFile)), version: manifest.version };
    if (host === "antigravity") {
      // Antigravity uses its own manifest fields.
      delete plugin.license;
      delete plugin.keywords;
      delete plugin.repository;
      if (logo) plugin.logo = `assets/${logo}`;
    }
    if (host === "codex" && logo) plugin.interface.logo = `./assets/${logo}`;
    if (host === "claude-code" && /\.(png|jpe?g)$/.test(logo ?? "")) plugin.icon = `./assets/${logo}`;
    await writeJson(join(destination, pluginFile), plugin);
    await copyFile(join(source, mcpFile), join(destination, mcpFile));
    if (catalogFile) {
      const catalog = await readJson(join(source, catalogFile));
      if (host === "claude-code") catalog.plugins[0].version = manifest.version;
      await writeJson(join(marketplace, catalogFile), catalog);
    }
  }

  const dshSource = join(root, "adapters/dsh");
  const dsh = join(output, "dsh");
  await copyShared(dsh);
  const dshManifest = await readJson(join(dshSource, "package.json"));
  await writeJson(join(dsh, "package.json"), {
    ...metadata,
    repository: manifest.repository,
    ...dshManifest,
    version: manifest.version,
    engines: { ...manifest.engines, ...dshManifest.engines },
    files: [...dshManifest.files, "README.zh-CN.md", "LICENSE.typebox"],
  });
  await copyFile(join(dshSource, "cordis.patch.yml"), join(dsh, "cordis.patch.yml"));
  pack(dsh, output);
  pack(root, output);
}

function publish(output) {
  const lock = join(root, ".tdx-dist-publish");
  const previous = join(stage, "previous");
  mkdirSync(lock);
  try {
    let hadPrevious = false;
    try {
      renameSync(dist, previous);
      hadPrevious = true;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }

    try {
      renameSync(output, dist);
    } catch (error) {
      if (hadPrevious) {
        try {
          renameSync(previous, dist);
        } catch (restoreError) {
          preserveStage = true;
          throw new AggregateError([error, restoreError], `Build failed. Previous dist is at ${previous}`);
        }
      }
      throw error;
    }
  } finally {
    rmdirSync(lock);
  }
}

async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

async function writeJson(file, data) {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(data, null, 2)}\n`);
}

function pack(cwd, output) {
  const result = spawnSync(process.execPath, [
    process.env.npm_execpath,
    "pack",
    "--ignore-scripts",
    "--quiet",
    "--pack-destination",
    output,
  ], { cwd, stdio: "inherit" });
  if (result.error) throw result.error;
  if (result.status !== 0) throw new Error(`npm pack failed for ${cwd} (${result.status})`);
}
