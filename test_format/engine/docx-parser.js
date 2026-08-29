/**
 * docx-parser.js — 试卷解析引擎 v2
 *
 * 能力升级：
 *   - 支持 .docx（段落/图片/表格按文档顺序提取）
 *   - 支持纯文本（.txt / 粘贴文本）
 *   - 提取图片尺寸（EMU → px），供排版引擎等比缩放
 *   - 统一的段落分类器 classifyText()（解析器与排版器共用同一套规则，保证稳定一致）
 *   - 识别行内选项（A. xx  B. yy 同段）、多种编号/分值分隔符
 */

const fs = require("fs");
const path = require("path");
const AdmZip = require("adm-zip");

/* ==================== 段落分类（单一事实来源） ==================== */

/** 判断是否为图题/表题 */
function isCaption(text) {
  return /^[图图表]\s*\d/.test(text) || /^[图图表]\s*[一二三四五六七八九十]/.test(text) || /^图例/.test(text);
}

/**
 * 统一段落分类
 * @returns {'empty'|'answer-head'|'sec-i'|'sec-ii'|'major'|'read-materials'|'material'|'nonmc-lead'|'nonmc-q'|'q'|'subq'|'option'|'caption'|'legend'|'score-note'|'meta'|'body'}
 */
function classifyText(text) {
  const t = String(text || "").trim();
  if (!t) return "empty";
  if (/^参考答/.test(t) || /^评分标准/.test(t)) return "answer-head";
  if (/^第[ⅠI]/.test(t)) return "sec-i";
  if (/^第[ⅡII]/.test(t)) return "sec-ii";
  // 非选择题大题引导句：可带（一）前缀，以"阅读"开头、含（X分）、无前导数字
  // （须在大题标题"（一）"判定之前，否则 （一）阅读…（20分） 会被误判为大题标题）
  if (/^(?:[（(][一二三四五六七八九十][）)])?\s*阅读.*?[（(]\s*\d+\s*分[）)]/.test(t) && !/^\d/.test(t)) return "nonmc-lead";
  // 大题标题变体：第一部分/（一）/第1题/一、
  if (/^第[一二三四五六七八九十]+部分/.test(t)) return "major";
  if (/^[（(][一二三四五六七八九十][）)]/.test(t)) return "major";
  if (/^第\s*\d+\s*题/.test(t)) return "major";
  if (/^[一二三四五六七八九十]+、/.test(t)) return "major";
  if (/^阅读以下材料/.test(t)) return "read-materials";
  if (/^材料[一二三四五六七八九十]/.test(t)) return "material";
  // 卷头信息：考试时间/满分/姓名等 → 居中灰色小字
  if (/^(考试时间|满分|总分|考试科目|题量|试卷类型|学校|姓名|班级|学号|座位号|注意)/.test(t)) return "meta";
  // 带分值的小题（含无分隔符形式 "19结合…（6分）"）
  if (/^\d+\s*[.、．]?\s*.*?[（(]\s*\d+\s*分[）)]/.test(t)) return "nonmc-q";
  // 普通小题（选择题等）
  if (/^\d+\s*[.、．]/.test(t)) return "q";
  // 子题 (1)(2)(3)、①②③、（1）
  if (/^[（(]\s*\d+\s*[）)]/.test(t)) return "subq";
  if (/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(t)) return "subq";
  // 选项 A. / A、 / A． / A: / A：
  if (/^[A-D]\s*[.、．:：]/.test(t)) return "option";
  if (isCaption(t)) return "caption";
  if (/^图例/.test(t)) return "legend";
  if (/^共\s*\d+\s*分/.test(t)) return "score-note";
  return "body";
}

/** 是否选择题（普通小题 + 后续出现选项） */
function isChoiceQuestion(text, nextTexts) {
  const cls = classifyText(text);
  if (cls !== "q") return false;
  const next = (nextTexts || []).map(x => classifyText(x));
  return next.some(c => c === "option");
}

/**
 * 拆分同一段落内的多个选项： "A. xx  B. yy  C. zz" → [A. xx, B. yy, C. zz]
 * 只在选项前有空白或右括号时拆分（避免把正文中的 "模型A. 数据" 误拆）
 */
function splitInlineOptions(text) {
  const parts = String(text || "").split(/(?<=[\s)）])(?=[A-D]\s*[.、．:：])/).map(p => p.trim()).filter(Boolean);
  return parts.length > 1 ? parts : null;
}

/* ==================== DOCX 解析 ==================== */

async function parseDocx(filePath) {
  const zip = new AdmZip(filePath);
  const docXml = zip.readAsText("word/document.xml");
  if (!docXml) throw new Error("无法读取 word/document.xml");

  // rId → 文件名映射
  const relsXml = zip.readAsText("word/_rels/document.xml.rels") || "";
  const ridMap = {};
  const relRegex = /<Relationship[^>]*Id="([^"]+)"[^>]*Target="([^"]+)"/g;
  let m;
  while ((m = relRegex.exec(relsXml)) !== null) {
    if (m[2].startsWith("media/")) ridMap[m[1]] = path.basename(m[2]);
  }

  // 提取所有元素（段落+表格）保持文档顺序
  const elements = extractAllElements(docXml, ridMap);

  // 提取图片
  const images = [];
  const mediaEntries = zip.getEntries().filter(e =>
    e.entryName.startsWith("word/media/") &&
    /\.(png|jpe?g|gif|bmp|svg)$/i.test(e.entryName)
  );
  mediaEntries.forEach(entry => {
    images.push({
      fileName: path.basename(entry.entryName),
      data: entry.getData(),
      size: entry.header.size
    });
  });

  const imageMap = {};
  images.forEach(img => { imageMap[img.fileName] = img; });

  // 分析结构
  const structure = analyzeStructure(elements);

  return { elements, paragraphs: elements.filter(e => e.type === "para"), images, imageMap, structure, format: "docx" };
}

/** 提取所有元素（段落 + 表格），保持文档顺序 */
function extractAllElements(xml, ridMap) {
  const elements = [];
  const combined = /<w:p[\s\S]*?<\/w:p>|<w:tbl[\s\S]*?<\/w:tbl>/g;
  let m;
  while ((m = combined.exec(xml)) !== null) {
    const block = m[0];
    if (block.startsWith("<w:tbl")) {
      elements.push(parseTable(block));
    } else {
      elements.push(parseParagraph(block, ridMap));
    }
  }
  return elements;
}

/** 解析单个段落 */
function parseParagraph(pBlock, ridMap) {
  const styleMatch = pBlock.match(/<w:pStyle w:val="([^"]+)"/);
  const alignMatch = pBlock.match(/<w:jc w:val="([^"]+)"/);

  const texts = [];
  const rRegex = /<w:r[\s\S]*?<\/w:r>/g;
  let rMatch;
  while ((rMatch = rRegex.exec(pBlock)) !== null) {
    const r = rMatch[0];
    // 段落内换行
    if (/<w:br\b/.test(r)) texts.push("\n");
    // 制表符（选项行常用 Tab 分隔）
    if (/<w:tab\b/.test(r)) texts.push("  ");
    const tMatch = r.match(/<w:t[^>]*>([\s\S]*?)<\/w:t>/);
    if (tMatch) texts.push(tMatch[1]);
  }

  // 图片引用 rId → 文件名 + 尺寸（EMU → px，1px = 9525EMU）
  const imgRefs = [];
  const imgDims = {};
  const imgRegex = /<a:blip[^>]*r:embed="([^"]+)"/g;
  let iMatch;
  while ((iMatch = imgRegex.exec(pBlock)) !== null) {
    const fn = ridMap[iMatch[1]];
    if (!fn) continue;
    imgRefs.push(fn);
    // 从同一段落里找该图片对应的 extent（<wp:extent cx cy> 或 <a:extent>）
    const paraSnippet = pBlock.slice(Math.max(0, iMatch.index - 2000), iMatch.index + 2000);
    const ext = paraSnippet.match(/<(?:wp:extent|a:extent)\s+cx="(\d+)"\s+cy="(\d+)"/) ||
                paraSnippet.match(/<(?:wp:extent|a:extent)\s+cy="(\d+)"\s+cx="(\d+)"/);
    if (ext) {
      imgDims[fn] = { w: Math.round(parseInt(ext[1]) / 9525), h: Math.round(parseInt(ext[2]) / 9525) };
    }
  }

  return {
    type: "para",
    text: texts.join(""),
    style: styleMatch ? styleMatch[1] : null,
    alignment: alignMatch ? alignMatch[1] : null,
    imgRefs,
    imgDims: Object.keys(imgDims).length ? imgDims : null
  };
}

/** 解析 Word 表格 */
function parseTable(tblBlock) {
  const rows = [];
  const trRegex = /<w:tr[\s\S]*?<\/w:tr>/g;
  let trMatch;
  while ((trMatch = trRegex.exec(tblBlock)) !== null) {
    const tr = trMatch[0];
    const cells = [];
    const tcRegex = /<w:tc[\s\S]*?<\/w:tc>/g;
    let tcMatch;
    while ((tcMatch = tcRegex.exec(tr)) !== null) {
      const tc = tcMatch[0];
      const texts = [];
      const tRegex = /<w:t[^>]*>([^<]*)<\/w:t>/g;
      let tM;
      while ((tM = tRegex.exec(tc)) !== null) texts.push(tM[1]);
      cells.push(texts.join(""));
    }
    rows.push(cells);
  }
  return { type: "table", rows };
}

/* ==================== 纯文本解析 ==================== */

/** 纯文本 → 元素列表（每个非空行为一个段落，保证题目/选项/材料可独立分类） */
function parseTextElements(text) {
  const elements = [];
  const lines = String(text || "")
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .map(l => l.trim());
  lines.forEach(line => {
    if (!line) return;
    elements.push({ type: "para", text: line, style: null, alignment: null, imgRefs: [], imgDims: null });
  });
  return elements;
}

async function parseText(text) {
  const elements = parseTextElements(text);
  const structure = analyzeStructure(elements);
  return { elements, paragraphs: elements.filter(e => e.type === "para"), images: [], imageMap: {}, structure, format: "text" };
}

/* ==================== 结构分析 ==================== */

function analyzeStructure(elements) {
  const result = {
    header: [],
    sections: [],
    questions: [],          // 选择题：{num, text, options[], hasOptions, images[]}
    nonChoiceQuestions: [], // 非选择题：{num, points, text}
    materials: [],
    answerSection: null
  };
  let inAnswer = false, qCounter = 0, optCount = 0;

  for (let i = 0; i < elements.length; i++) {
    const el = elements[i];
    if (el.type !== "para") continue;
    const text = el.text.trim();
    if (!text) continue;

    if (text.includes("参考答") || text.includes("评分标准")) {
      inAnswer = true;
      result.answerSection = { startIndex: i, paragraphs: [] };
      continue;
    }
    if (inAnswer && result.answerSection) {
      result.answerSection.paragraphs.push(el);
      continue;
    }

    if (/^第[ⅠI]/i.test(text)) { result.sections.push({ title: text, index: i }); continue; }
    if (/^第[ⅡII]/i.test(text)) { result.sections.push({ title: text, index: i }); continue; }

    if (/^材料/.test(text) || /^阅读以下材料/.test(text)) {
      result.materials.push({ text, index: i });
      continue;
    }

    const qm = text.match(/^(\d+)\s*[.、．]/);
    if (qm && classifyText(text) === "q") {
      qCounter++;
      // 题干与选项同段：如 "1. 题目（　）A. 甲  B. 乙"
      const inline = splitInlineOptions(text);
      let qText = text;
      let qOpts = [];
      if (inline && /^\d/.test(inline[0])) {
        qText = inline[0];
        qOpts = inline.slice(1);
      }
      result.questions.push({
        num: parseInt(qm[1]), text: qText, index: i,
        options: qOpts.slice(), hasOptions: qOpts.length > 0, images: (el.imgRefs || []).slice()
      });
      optCount = qOpts.length;
      continue;
    }

    if (classifyText(text) === "option") {
      optCount++;
      // 行内多选项拆分
      const parts = splitInlineOptions(text);
      if (result.questions.length > 0) {
        if (parts) {
          result.questions[result.questions.length - 1].options.push(...parts);
        } else {
          result.questions[result.questions.length - 1].options.push(text);
        }
        result.questions[result.questions.length - 1].hasOptions = true;
      }
      continue;
    }

    // 非选择题（带分值）
    const ncM = text.match(/^(\d+)\s*[.、．]?\s*.*?[（(]\s*(\d+)\s*分[）)]/);
    if (ncM) {
      result.nonChoiceQuestions.push({
        num: parseInt(ncM[1]), points: parseInt(ncM[2]), text, index: i
      });
      continue;
    }

    if (result.sections.length === 0 && result.questions.length === 0) {
      result.header.push(el);
    }
  }

  return result;
}

/**
 * 为段落列表逐段打标签（含 q → q-mc/q-nc 判定），供前端编辑与排版使用
 * @returns {string[]}
 */
function tagParagraphs(paragraphs) {
  const tags = [];
  for (let i = 0; i < paragraphs.length; i++) {
    const p = paragraphs[i];
    let tag = classifyText(p.text || "");
    if (tag === "q") {
      // 后面 3 段是否出现选项 → 选择题/非选择题
      const next = paragraphs.slice(i + 1, i + 4).map(x => classifyText(x.text || ""));
      tag = next.includes("option") ? "q-mc" : "q-nc";
    }
    tags.push(tag);
  }
  return tags;
}

module.exports = {
  parseDocx, parseText, parseTextElements,
  parseParagraph, parseTable, analyzeStructure,
  classifyText, isCaption, splitInlineOptions, isChoiceQuestion, tagParagraphs
};
