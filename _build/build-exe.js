/**
 * build-exe.js — 将两个 skill 打包为单文件 EXE（Node.js SEA 方案）
 *
 * 产物：
 *   - D:\XML\skill\resume_skill\简历生成器.exe
 *   - D:\XML\skill\test_format\试卷排版美化系统.exe
 *
 * 原理：
 *   1. esbuild 将入口（含所有依赖）打包为单个 CJS 文件
 *   2. 静态资源（HTML/CSS/JS/字体/模板）通过 sea-config assets 内嵌
 *   3. node --experimental-sea-config 生成 blob
 *   4. 复制 node.exe → 目标 exe，postject 注入 blob
 */

const { execSync } = require("child_process");
const fs = require("fs");
const path = require("path");

const BUILD = __dirname;
const ROOT = path.resolve(BUILD, "..");
const RESUME = path.join(ROOT, "resume_skill");
const EXAM = path.join(ROOT, "test_format");
const SENTINEL = "NODE_SEA_FUSE_fce680ab2cc467b6e072b8b5df1996b2";

function sh(cmd, cwd) {
  console.log(">", cmd);
  execSync(cmd, { cwd, stdio: "inherit", shell: "cmd.exe" });
}

function ensureDeps() {
  if (!fs.existsSync(path.join(BUILD, "node_modules", "esbuild")) ||
      !fs.existsSync(path.join(BUILD, "node_modules", "postject"))) {
    sh("npm install esbuild postject --no-audit --no-fund", BUILD);
  }
}

function walk(dir) {
  const out = [];
  const SKIP_EXT = [".exe", ".blob", ".cjs", ".map", ".log"];
  for (const f of fs.readdirSync(dir, { withFileTypes: true })) {
    if (f.name === "node_modules") continue;
    const full = path.join(dir, f.name);
    if (f.isDirectory()) out.push(...walk(full));
    else {
      if (SKIP_EXT.includes(path.extname(f.name).toLowerCase())) continue;
      out.push(full);
    }
  }
  return out;
}

function rel(p, base) { return path.relative(base, p).replace(/\\/g, "/"); }

/**
 * 生成资源清单模块：所有静态资源 base64 内嵌（避开 SEA getAsset 对二进制/编码的兼容问题）
 * 产物形如：module.exports = [{ rel, data64 }, ...]
 */
function writeManifest(file, entries) {
  const enriched = entries.map(e => {
    const data64 = fs.readFileSync(e.abs).toString("base64");
    return { rel: e.rel, data64 };
  });
  fs.writeFileSync(file, "module.exports = " + JSON.stringify(enriched) + ";\n");
}

/** 生成 sea-config.json 并产出 blob */
function makeBlob(configFile, blobName) {
  sh(`node --experimental-sea-config ${configFile}`, BUILD);
  return path.join(BUILD, blobName);
}

/** 复制 node.exe 并用 postject 注入 blob */
function makeExe(blobPath, outExe) {
  const nodeExe = process.execPath;
  fs.copyFileSync(nodeExe, outExe);
  const postject = path.join(BUILD, "node_modules", ".bin", "postject.cmd");
  sh(`"${postject}" "${outExe}" NODE_SEA_BLOB "${blobPath}" --sentinel-fuse ${SENTINEL}`, BUILD);
  console.log(`  ✅ 生成: ${outExe} (${(fs.statSync(outExe).size / 1048576).toFixed(1)} MB)`);
}

/* ==================== 简历生成器 EXE ==================== */
function buildResumeExe() {
  console.log("\n========== 1/2 简历生成器 EXE ==========");

  // 收集静态资源
  const files = walk(RESUME);
  const manifest = [];
  for (const f of files) {
    const r = rel(f, RESUME);
    manifest.push({ rel: r, abs: f });
  }
  writeManifest(path.join(BUILD, "resume-manifest.generated.js"), manifest);

  // 打包入口
  sh(`node node_modules/esbuild/bin/esbuild resume-server.js --bundle --platform=node --format=cjs --target=node18 --external:node:sea --outfile=resume-bundle.cjs`, BUILD);

  // sea-config（资源已内嵌进 manifest，无需 assets）
  const cfg = {
    main: "resume-bundle.cjs",
    output: "resume.blob",
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: true,
    assets: {}
  };
  fs.writeFileSync(path.join(BUILD, "sea-config-resume.json"), JSON.stringify(cfg, null, 2));

  const blob = makeBlob("sea-config-resume.json", "resume.blob");
  makeExe(blob, path.join(RESUME, "简历生成器.exe"));
}

/* ==================== 试卷排版美化系统 EXE ==================== */
function buildExamExe() {
  console.log("\n========== 2/2 试卷排版美化系统 EXE ==========");

  // 收集资源：server/public + 试卷模板
  const pubFiles = walk(path.join(EXAM, "server", "public"));
  const tplFiles = walk(path.join(EXAM, "试卷模板"));
  const manifest = [];

  for (const f of pubFiles) {
    const r = rel(f, EXAM); // server/public/...
    manifest.push({ rel: r, abs: f });
  }
  for (const f of tplFiles) {
    const r = rel(f, EXAM); // 试卷模板/...
    manifest.push({ rel: r, abs: f });
  }
  writeManifest(path.join(EXAM, "server", "sea-manifest.generated.js"), manifest);

  // 打包入口（server/index.js 依赖 sea-manifest.generated.js，须先生成）
  sh(`node node_modules/esbuild/bin/esbuild ../test_format/server/index.js --bundle --platform=node --format=cjs --target=node18 --external:node:sea --outfile=exam-bundle.cjs`, BUILD);

  // sea-config（资源已内嵌进 manifest）
  const cfg = {
    main: "exam-bundle.cjs",
    output: "exam.blob",
    disableExperimentalSEAWarning: true,
    useSnapshot: false,
    useCodeCache: true,
    assets: {}
  };
  fs.writeFileSync(path.join(BUILD, "sea-config-exam.json"), JSON.stringify(cfg, null, 2));

  const blob = makeBlob("sea-config-exam.json", "exam.blob");
  makeExe(blob, path.join(EXAM, "试卷排版美化系统.exe"));
}

/* ==================== 主流程 ==================== */
ensureDeps();
buildResumeExe();
buildExamExe();
console.log("\n========== 全部完成 ==========");
