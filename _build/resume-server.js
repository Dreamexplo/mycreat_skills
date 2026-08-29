/**
 * resume-server.js — 简历生成器单文件 EXE 入口（零依赖）
 *
 * - 普通运行（node resume-server.js）：直接服务 resume_skill/ 目录
 * - SEA 打包运行：从 EXE 内嵌资源解压到临时目录后提供 Web 服务
 * - 自动选择空闲端口并打开默认浏览器
 */

const http = require("node:http");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { spawn } = require("node:child_process");

let isSea = false;
try {
  isSea = !!(require("node:sea") && require("node:sea").isSea && require("node:sea").isSea());
} catch (e) { isSea = false; }

const DATA_DIR = isSea
  ? (process.env.RESUME_DATA_DIR || path.join(os.tmpdir(), "resume-builder-app"))
  : path.join(__dirname, "..");

const WEB_DIR = isSea ? path.join(DATA_DIR, "web") : path.join(__dirname, "..", "resume_skill");

/* SEA：解压内嵌资源（base64 manifest，无需 getAsset） */
if (isSea) {
  try {
    let manifest = [];
    try { manifest = require("./resume-manifest.generated.js"); } catch (e) { manifest = []; }
    for (const entry of manifest) {
      const out = path.join(WEB_DIR, entry.rel);
      const buf = Buffer.from(entry.data64, "base64");
      if (buf) {
        fs.mkdirSync(path.dirname(out), { recursive: true });
        fs.writeFileSync(out, buf);
      }
    }
    console.log("  📦 简历资源已就绪: " + WEB_DIR);
  } catch (e) {
    console.error("  资源解压失败:", e.message);
  }
}

/* MIME 表 */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8",
  ".txt": "text/plain; charset=utf-8",
  ".woff2": "font/woff2",
  ".woff": "font/woff",
  ".ttf": "font/ttf",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg"
};

const server = http.createServer((req, res) => {
  try {
    let urlPath;
    try { urlPath = decodeURIComponent(new URL(req.url, "http://localhost").pathname); }
    catch (e) { urlPath = "/"; }
    if (urlPath === "/") urlPath = "/index.html";

    const full = path.normalize(path.join(WEB_DIR, urlPath));
    if (!full.startsWith(WEB_DIR)) {
      res.writeHead(403); res.end("Forbidden"); return;
    }

    if (fs.existsSync(full) && fs.statSync(full).isDirectory()) {
      const idx = path.join(full, "index.html");
      if (fs.existsSync(idx)) { serve(res, idx); return; }
    }
    if (fs.existsSync(full)) { serve(res, full); return; }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("404 Not Found");
  } catch (e) {
    res.writeHead(500); res.end("Server Error");
  }
});

function serve(res, filePath) {
  const ext = path.extname(filePath).toLowerCase();
  const data = fs.readFileSync(filePath);
  res.writeHead(200, {
    "Content-Type": MIME[ext] || "application/octet-stream",
    "Content-Length": data.length,
    "Cache-Control": "no-cache"
  });
  res.end(data);
}

const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 0;
server.listen(port, () => {
  const actual = server.address().port;
  console.log("");
  console.log("  ============================================");
  console.log("    简约简历生成器 v2  已启动");
  console.log("  ============================================");
  console.log(`  访问地址: http://localhost:${actual}`);
  console.log(`  关闭本窗口即可退出程序`);
  console.log("");
  if (isSea && !process.argv.includes("--no-open")) {
    try {
      spawn("cmd", ["/c", "start", "", `http://localhost:${actual}`], { detached: true, stdio: "ignore" }).unref();
    } catch (e) { /* ignore */ }
  }
});

server.on("error", (err) => {
  console.error("启动失败:", err.message);
  process.exit(1);
});
