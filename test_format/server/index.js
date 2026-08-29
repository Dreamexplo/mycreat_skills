/**
 * server/index.js — 试卷排版美化系统 Web 服务器 v2
 *
 * 升级点：
 *   - 支持 .docx 与 .txt 上传、粘贴文本解析
 *   - /api/format-direct 支持 texts 覆盖（在线编辑后排版）
 *   - 支持打包为单文件 EXE（SEA）：自动解压内置资源到数据目录、自动选空闲端口并打开浏览器
 */

const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const os = require("os");
const { spawn } = require("child_process");

/* ---------------- SEA（单文件 EXE）支持：须在 require helpers 之前设置环境 ---------------- */
let isSea = false;
try {
  isSea = !!(require("node:sea") && require("node:sea").isSea && require("node:sea").isSea());
} catch (e) { isSea = false; }

const DATA_DIR = isSea
  ? (process.env.EXAM_DATA_DIR || path.join(os.tmpdir(), "exam-formatter-app"))
  : path.join(__dirname, "..");

if (isSea && !process.env.EXAM_TEMPLATES_DIR) {
  process.env.EXAM_TEMPLATES_DIR = path.join(DATA_DIR, "试卷模板");
}

const { parseDocx, parseText, tagParagraphs } = require("../engine/docx-parser");
const { generateFormattedDocx } = require("../engine/formatter");
const { generatePreviewHtml } = require("../engine/preview-html");
const { getTemplateList, getTemplateContent, uniquePrefix, ensureDir } = require("../engine/helpers");

const PUBLIC_DIR = process.env.EXAM_PUBLIC_DIR || path.join(DATA_DIR, "server", "public");
const UPLOAD_DIR = ensureDir(process.env.EXAM_UPLOAD_DIR || path.join(DATA_DIR, "uploads"));

/* SEA 内嵌资源解压（public + 试卷模板；base64 manifest，无需 getAsset） */
if (isSea) {
  try {
    let manifest = [];
    try { manifest = require("./sea-manifest.generated.js"); } catch (e) { manifest = []; }
    for (const entry of manifest) {
      const out = path.join(DATA_DIR, entry.rel);
      const buf = Buffer.from(entry.data64, "base64");
      if (buf) {
        ensureDir(path.dirname(out));
        fs.writeFileSync(out, buf);
      }
    }
    console.log(`  📦 已就绪数据目录: ${DATA_DIR}`);
  } catch (e) {
    console.error("  资源解压失败:", e.message);
  }
}

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : (isSea ? 0 : 3000);

/* ---------------- multer（支持 .docx 与 .txt） ---------------- */
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const prefix = uniquePrefix();
    const ext = path.extname(file.originalname) || ".docx";
    cb(null, `${prefix}${ext}`);
  }
});
const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === ".docx" || ext === ".txt" || ext === ".md") return cb(null, true);
    cb(new Error("仅支持 .docx / .txt / .md 文件"));
  },
  limits: { fileSize: 50 * 1024 * 1024 }
});

app.use(express.static(PUBLIC_DIR));
app.use(express.json({ limit: "50mb" }));

/* ==================== API ==================== */

// 模板列表
app.get("/api/templates", (req, res) => {
  res.json({ success: true, templates: getTemplateList() });
});

// 模板内容（用于前端展示排版规范）
app.get("/api/template-content", (req, res) => {
  const { level, subject } = req.query;
  const content = getTemplateContent(level, subject);
  if (!content) return res.status(404).json({ success: false, error: "模板不存在" });
  res.json({ success: true, content });
});

/** 解析结果统一响应（含每段自动标签） */
function respondParsed(res, parsed, originalName, filePath, uploadName) {
  const tags = tagParagraphs(parsed.paragraphs);
  res.json({
    success: true,
    data: {
      fileName: originalName,
      filePath: filePath || null,
      uploadName: uploadName || null,
      format: parsed.format || "docx",
      paragraphs: parsed.paragraphs.map((p, i) => ({
        text: p.text, style: p.style, alignment: p.alignment,
        imgRefs: p.imgRefs || [], imgDims: p.imgDims || null,
        tag: tags[i] || "body"
      })),
      structure: parsed.structure,
      imageCount: parsed.images.length,
      imageNames: parsed.images.map(i => i.fileName)
    }
  });
}

// 上传（.docx / .txt）
app.post("/api/upload", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: "请上传文件" });

    const filePath = req.file.path;
    const originalName = Buffer.from(req.file.originalname, "latin1").toString("utf8");
    const ext = path.extname(originalName).toLowerCase();

    let parsed;
    if (ext === ".txt" || ext === ".md") {
      const text = fs.readFileSync(filePath, "utf-8");
      parsed = await parseText(text);
    } else {
      parsed = await parseDocx(filePath);
    }

    respondParsed(res, parsed, originalName, filePath, req.file.filename);
  } catch (err) {
    console.error("解析失败:", err);
    res.status(500).json({ success: false, error: `解析失败: ${err.message}` });
  }
});

// 粘贴文本解析
app.post("/api/parse-text", async (req, res) => {
  try {
    const { text } = req.body || {};
    if (!text || !String(text).trim()) {
      return res.status(400).json({ success: false, error: "文本不能为空" });
    }
    const parsed = await parseText(String(text));
    respondParsed(res, parsed, "粘贴文本.txt", null, null);
  } catch (err) {
    console.error("解析失败:", err);
    res.status(500).json({ success: false, error: `解析失败: ${err.message}` });
  }
});

/** 由解析结果 + 模板选项生成 docx 并发送（透传全部自定义模板参数） */
async function sendDocx(res, parsed, templateOpts, baseName) {
  const styleOpts = Object.assign({
    subject: "",
    endMark: true,
    showCard: true,
    showAnswer: true,
    showHeader: true,
    themeColor: "2B579A",
    fontBody: "SimSun",
    fontHead: "SimHei"
  }, templateOpts || {});
  const buffer = await generateFormattedDocx(parsed, styleOpts);
  const outputName = encodeURIComponent(`排版_${baseName || "output"}`);
  res.setHeader("Content-Type", "application/vnd.openxmlformats-officedocument.wordprocessingml.document");
  res.setHeader("Content-Disposition", `attachment; filename*=UTF-8''${outputName}.docx`);
  res.send(buffer);
}

/** 应用编辑模型（items：{text, tag, points, group}，与段落对齐）到解析结果 */
function applyItems(parsed, items) {
  if (!Array.isArray(items) || items.length === 0) return;
  let pi = 0;
  parsed.elements = parsed.elements.map(el => {
    if (el.type === "para" && pi < items.length) {
      const it = items[pi++];
      const next = { ...el };
      if (typeof it.text === "string") next.text = it.text;
      return next;
    }
    return el;
  });
  parsed.paragraphs = parsed.elements.filter(e => e.type === "para");
  parsed.items = items;
}

// 排版生成（从文件路径直接读取；items 覆盖文本与标签）
app.post("/api/format-direct", async (req, res) => {
  try {
    const { filePath, templateOpts, items, texts } = req.body || {};
    if (!filePath || !fs.existsSync(filePath)) {
      return res.status(400).json({ success: false, error: "文件不存在" });
    }

    const parsed = await parseDocx(filePath);
    if (Array.isArray(items) && items.length > 0) applyItems(parsed, items);
    else if (Array.isArray(texts) && texts.length > 0) {  // 兼容旧版 texts
      let ti = 0;
      parsed.elements = parsed.elements.map(el => {
        if (el.type === "para" && ti < texts.length) return { ...el, text: String(texts[ti++]) };
        return el;
      });
      parsed.paragraphs = parsed.elements.filter(e => e.type === "para");
    }

    const baseName = path.basename(templateOpts?.fileName || "output").replace(/\.(docx|txt|md)$/i, "");
    await sendDocx(res, parsed, templateOpts, baseName);
  } catch (err) {
    console.error("排版失败:", err);
    res.status(500).json({ success: false, error: `排版失败: ${err.message}` });
  }
});

// 纯文本直接排版（支持 items 标签）
app.post("/api/format-txt", async (req, res) => {
  try {
    const { text, templateOpts, items } = req.body || {};
    if (!text && !(Array.isArray(items) && items.length)) {
      return res.status(400).json({ success: false, error: "文本不能为空" });
    }
    const srcText = Array.isArray(items) && items.length ? items.map(i => i.text).join("\n") : String(text);
    const parsed = await parseText(srcText);
    if (Array.isArray(items) && items.length) applyItems(parsed, items);
    await sendDocx(res, parsed, templateOpts, "文本试卷");
  } catch (err) {
    console.error("排版失败:", err);
    res.status(500).json({ success: false, error: `排版失败: ${err.message}` });
  }
});

// 排版 HTML 预览（镜像 docx 排版决策；图片经 /api/image 提供）
app.post("/api/preview", async (req, res) => {
  try {
    const { filePath, templateOpts, items, text } = req.body || {};
    let parsed;
    if (filePath && fs.existsSync(filePath)) {
      parsed = await parseDocx(filePath);
    } else if (text || (Array.isArray(items) && items.length)) {
      const srcText = Array.isArray(items) && items.length ? items.map(i => i.text).join("\n") : String(text || "");
      parsed = await parseText(srcText);
    } else {
      return res.status(400).json({ success: false, error: "缺少内容" });
    }
    if (Array.isArray(items) && items.length) applyItems(parsed, items);

    const opts = Object.assign({
      subject: "", endMark: true, showCard: true, showAnswer: true,
      showHeader: true, themeColor: "2B579A", fontBody: "SimSun", fontHead: "SimHei"
    }, templateOpts || {});
    // 图片地址基址：仅当有上传文件时可访问
    const uploadName = templateOpts?.uploadName;
    if (uploadName) opts.imageBase = `/api/image/${encodeURIComponent(uploadName)}`;

    const { html } = generatePreviewHtml(parsed, opts);
    res.json({ success: true, html });
  } catch (err) {
    console.error("预览失败:", err);
    res.status(500).json({ success: false, error: `预览失败: ${err.message}` });
  }
});

// 提供上传 docx 内的图片（供预览使用）
app.get("/api/image/:uploadName/:fileName", async (req, res) => {
  try {
    const { uploadName, fileName } = req.params;
    if (!/^[A-Za-z0-9_\-]+\.(docx|docm)$/i.test(uploadName)) return res.status(400).send("bad uploadName");
    if (!/^[\w.\-]+$/i.test(fileName)) return res.status(400).send("bad fileName");
    const filePath = path.join(UPLOAD_DIR, uploadName);
    if (!fs.existsSync(filePath)) return res.status(404).send("文件不存在");

    const AdmZip = require("adm-zip");
    const zip = new AdmZip(filePath);
    const entry = zip.getEntry(`word/media/${fileName}`);
    if (!entry) return res.status(404).send("图片不存在");
    const ext = path.extname(fileName).toLowerCase().slice(1).replace(/^jpg$/, "jpeg");
    const mime = { png: "image/png", jpeg: "image/jpeg", gif: "image/gif", bmp: "image/bmp", svg: "image/svg+xml" }[ext] || "application/octet-stream";
    res.setHeader("Content-Type", mime);
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.send(entry.getData());
  } catch (err) {
    console.error("图片读取失败:", err);
    res.status(500).send("图片读取失败");
  }
});

// 健康检查
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", templates: getTemplateList().length, mode: isSea ? "sea" : "node" });
});

/* ==================== 启动 ==================== */
const server = app.listen(PORT, () => {
  const actual = server.address().port;
  console.log(`\n  ✅ 试卷排版美化系统 v2 已启动`);
  console.log(`  🌐 访问地址: http://localhost:${actual}`);
  console.log(`  📁 模板数量: ${getTemplateList().length}`);
  console.log(`  🧩 运行模式: ${isSea ? "单文件EXE" : "Node.js"}\n`);

  // SEA 模式自动打开浏览器（可传 --no-open 关闭）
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
