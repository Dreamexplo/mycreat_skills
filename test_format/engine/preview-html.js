/**
 * preview-html.js — 试卷排版 HTML 预览引擎
 *
 * 与 formatter.js 共用同一套决策（标签优先/自动分类回退/答题卡/参考答案），
 * 输出可浏览器直接展示的 HTML（镜像 docx 排版效果），图片经 /api/image 提供。
 */

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function pointsOf(text) {
  const m = String(text || "").match(/[（(]\s*(\d+)\s*分[）)]/);
  return m ? parseInt(m[1]) : 0;
}
function numOf(text) {
  const m = String(text || "").match(/^(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

function tagToCls(tag) {
  switch (tag) {
    case "q-mc": return "q-mc";
    case "q-nc": return "nonmc-q";
    case "option": case "major": case "material": case "read-materials":
    case "meta": case "sec-i": case "sec-ii": case "nonmc-lead":
    case "subq": case "caption": case "legend": case "score-note":
    case "answer": return tag;
    default: return "body";
  }
}

function generatePreviewHtml(parsedData, templateOpts = {}) {
  const { elements, imageMap, items } = parsedData;
  const opts = templateOpts || {};
  const subj = opts.subject || "综合";
  const imageBase = opts.imageBase || "";
  const theme = opts.themeColor || "#2B579A";

  let itemMap = null;
  if (Array.isArray(items) && items.length === (parsedData.paragraphs || []).length) {
    itemMap = new Map();
    let pi = 0;
    for (const el of elements) if (el.type === "para") itemMap.set(el, items[pi++]);
  }

  // 分离答案区
  const contentEls = [], answerEls = [];
  let inAnswer = false;
  for (const el of elements) {
    const it = itemMap ? itemMap.get(el) : null;
    if (el.type === "para" && ((it && it.tag === "answer") || /参考答|评分标准/.test(el.text || ""))) inAnswer = true;
    (inAnswer ? answerEls : contentEls).push(el);
  }

  // 统计（标签优先）
  let mcCount = 0, nonMcCount = 0, totalNcPoints = 0;
  if (itemMap) {
    for (const it of items) {
      if (it.tag === "q-mc") mcCount++;
      else if (it.tag === "q-nc") { nonMcCount++; totalNcPoints += (it.points || pointsOf(it.text)); }
      else if (it.tag === "nonmc-lead") { nonMcCount++; totalNcPoints += (it.points || pointsOf(it.text)); }
    }
  } else {
    const paras = contentEls.filter(e => e.type === "para").map(e => (e.text || "").trim()).filter(Boolean);
    for (let i = 0; i < paras.length; i++) {
      const cls = clsAuto(paras[i]);
      if (cls === "q") {
        const next = paras.slice(i + 1, i + 4).map(clsAuto);
        if (next.includes("option")) mcCount++; else nonMcCount++;
      } else if (cls === "nonmc-q" || cls === "nonmc-lead") { nonMcCount++; totalNcPoints += pointsOf(paras[i]); }
    }
  }

  const h = [];
  h.push(`<div class="pv-page" style="--pv-theme:${theme}">`);

  // ============ 卷头 ============
  h.push(`<div class="pv-title">${esc(opts.title || subj + "试卷")}</div>`);
  h.push(`<div class="pv-info">${esc(opts.infoLine || "（考试时间：__ 分钟  试卷满分：__ 分）")}</div>`);
  h.push(pvStudentTable());
  h.push(pvScoreTable());
  h.push(`<div class="pv-notice-head">注意事项：</div>`);
  (opts.notices && opts.notices.length ? opts.notices : [
    "1. 本试卷共 __ 页，请考生检查试卷完整性。",
    "2. 选择题用2B铅笔填涂，非选择题用黑色签字笔作答。",
    "3. 综合题须结合图文材料，条理清晰，表达准确。",
    "4. 考试结束后，将答题卡交回。"
  ]).forEach(n => h.push(`<div class="pv-notice">${esc(n)}</div>`));

  // ============ 内容区 ============
  let printedMc = false, printedNc = false, inChoice = true;
  const part1 = () => {
    const tpl = opts.part1Title;
    h.push(`<div class="pv-pagebreak"></div><div class="pv-section">${esc(tpl ? tpl.replace(/\{count\}/g, mcCount) : `第Ⅰ卷  选择题（共${mcCount}题）`)}</div>`);
    printedMc = true;
  };
  const part2 = () => {
    if (inChoice) {
      const tpl = opts.part2Title;
      h.push(`<div class="pv-pagebreak"></div><div class="pv-section">${esc(tpl ? tpl.replace(/\{points\}/g, totalNcPoints || "……") : `第Ⅱ卷  非选择题（共${totalNcPoints ? totalNcPoints + "分" : "……"}）`)}</div>`);
      inChoice = false;
      printedNc = true;
    }
  };

  for (const el of contentEls) {
    if (el.type === "table") {
      if (el.rows && el.rows.length) h.push(pvTable(el.rows));
      continue;
    }
    const t = el.text || "";
    const hasImg = el.imgRefs && el.imgRefs.length > 0;
    if (!t.trim() && hasImg) { pushImgs(h, el, imageBase); continue; }
    if (!t.trim()) continue;
    const it = itemMap ? itemMap.get(el) : null;
    const cls = (it && it.tag) ? tagToCls(it.tag) : clsAuto(t);

    if (cls === "meta") { h.push(`<div class="pv-meta">${esc(t)}</div>`); continue; }
    if (cls === "sec-i") { h.push(`<div class="pv-pagebreak"></div><div class="pv-section">${esc(t)}</div>`); printedMc = true; continue; }
    if (cls === "sec-ii") { h.push(`<div class="pv-pagebreak"></div><div class="pv-section">${esc(t)}</div>`); printedNc = true; inChoice = false; continue; }
    if (cls === "major" || cls === "read-materials") { h.push(`<div class="pv-subh">${esc(t)}</div>`); continue; }
    if (cls === "material") { h.push(`<div class="pv-material">${esc(t)}</div>`); continue; }
    if (cls === "nonmc-lead") {
      part2();
      h.push(`<div class="pv-lead">${esc(t)}</div>`);
      pushImgs(h, el, imageBase);
      continue;
    }
    if (cls === "nonmc-q") {
      part2();
      h.push(pvQ(t));
      pushImgs(h, el, imageBase);
      continue;
    }
    if (cls === "q-mc") {
      if (!printedMc && mcCount > 0) part1();
      h.push(pvQ(t));
      pushImgs(h, el, imageBase);
      continue;
    }
    if (cls === "q") {
      // 自动路径：看后续是否有选项
      const idx = contentEls.indexOf(el);
      const next = contentEls.slice(idx + 1, idx + 4).filter(e => e.type === "para").map(e => clsAuto(e.text));
      if (next.includes("option")) { if (!printedMc && mcCount > 0) part1(); h.push(pvQ(t)); }
      else { part2(); h.push(pvQ(t)); }
      pushImgs(h, el, imageBase);
      continue;
    }
    if (cls === "subq") { h.push(`<div class="pv-subq">${esc(t)}</div>`); continue; }
    if (cls === "option") { h.push(`<div class="pv-opt">${esc(t)}</div>`); continue; }
    if (cls === "caption" || cls === "legend") { h.push(`<div class="pv-caption">${esc(t)}</div>`); continue; }
    if (cls === "score-note") { h.push(`<div class="pv-score">${esc(t)}</div>`); continue; }
    h.push(`<div class="pv-body">${esc(t)}</div>`);
    pushImgs(h, el, imageBase);
  }

  // ============ 答题卡 ============
  if (opts.showCard !== false) {
    h.push(`<div class="pv-pagebreak"></div><div class="pv-card-title">${esc(opts.cardTitle || "答  题  卡")}</div>`);
    h.push(`<div class="pv-card-info">考试科目：${esc(subj)}　　姓名：____________　　班级：____________　　学号：____________</div>`);
    if (mcCount > 0) {
      h.push(`<div class="pv-subh">一、选择题（共${mcCount}题）</div>`);
      h.push(pvAnswerGrid(mcCount));
    }
    // 非选择题分组
    let groups = null, nonMcQs = [];
    if (itemMap) {
      let cur = null;
      for (const it of items) {
        if (it.tag === "nonmc-lead") { cur = { points: it.points || pointsOf(it.text), questions: [] }; if (!groups) groups = []; groups.push(cur); }
        else if (it.tag === "q-nc") { const q = { num: numOf(it.text), points: it.points || pointsOf(it.text) }; nonMcQs.push(q); if (cur) cur.questions.push(q); }
      }
    }
    const totalCard = totalNcPoints || nonMcQs.reduce((s, q) => s + (q.points || 0), 0);
    h.push(`<div class="pv-subh">二、非选择题（共${totalCard ? totalCard + "分" : (nonMcCount ? nonMcCount + "题" : "")}）</div>`);
    if (groups && groups.length) {
      groups.forEach((g, gi) => {
        const label = g.questions && g.questions.length ? `第${g.questions[0].num}题（${g.points}分）` : `第${gi + 1}题（${g.points}分）`;
        h.push(`<div class="pv-ans-head">${esc(label)}</div>`);
        h.push(pvAnswerArea(g.points || 6));
      });
    } else if (nonMcQs.length) {
      nonMcQs.forEach(q => { h.push(`<div class="pv-ans-head">第${q.num}题（${q.points}分）</div>`); h.push(pvAnswerArea(q.points || 6)); });
    } else if (nonMcCount > 0) {
      for (let n = 1; n <= nonMcCount; n++) { h.push(`<div class="pv-ans-head">第${n}题</div>`); h.push(pvAnswerArea(6)); }
    } else {
      h.push(pvAnswerArea(8));
    }
    h.push(`<div class="pv-total">总分：____ / 100分</div>`);
  }

  // ============ 参考答案 ============
  if (answerEls.length > 0 && opts.showAnswer !== false) {
    h.push(`<div class="pv-pagebreak"></div><div class="pv-card-title">${esc(opts.answerTitle || "参考答案与评分标准")}</div>`);
    for (const el of answerEls) {
      if (el.type === "table") { if (el.rows && el.rows.length) h.push(pvTable(el.rows)); continue; }
      const t = (el.text || "").trim();
      if (!t) continue;
      if (/^参考答/.test(t) && t.length < 20 && !/^\d/.test(t)) continue;
      const cls = clsAuto(t);
      if (cls === "major") h.push(`<div class="pv-subh">${esc(t)}</div>`);
      else if (cls === "subq") h.push(`<div class="pv-subq">${esc(t)}</div>`);
      else h.push(`<div class="pv-body">${esc(t)}</div>`);
    }
  }

  h.push(`</div>`);
  return { html: h.join("\n") };
}

/* ---------- 自动分类（与 docx-parser.classifyText 一致的精简版） ---------- */
function clsAuto(t) {
  t = String(t || "").trim();
  if (!t) return "empty";
  if (/^参考答/.test(t) || /^评分标准/.test(t)) return "answer-head";
  if (/^第[ⅠI]/.test(t)) return "sec-i";
  if (/^第[ⅡII]/.test(t)) return "sec-ii";
  if (/^(?:[（(][一二三四五六七八九十][）)])?\s*阅读.*?[（(]\s*\d+\s*分[）)]/.test(t) && !/^\d/.test(t)) return "nonmc-lead";
  if (/^第[一二三四五六七八九十]+部分/.test(t)) return "major";
  if (/^[（(][一二三四五六七八九十][）)]/.test(t)) return "major";
  if (/^第\s*\d+\s*题/.test(t)) return "major";
  if (/^[一二三四五六七八九十]+、/.test(t)) return "major";
  if (/^阅读以下材料/.test(t)) return "read-materials";
  if (/^材料[一二三四五六七八九十]/.test(t)) return "material";
  if (/^(考试时间|满分|总分|考试科目|题量|试卷类型|学校|姓名|班级|学号|座位号|注意)/.test(t)) return "meta";
  if (/^\d+\s*[.、．]?\s*.*?[（(]\s*\d+\s*分[）)]/.test(t)) return "nonmc-q";
  if (/^\d+\s*[.、．]/.test(t)) return "q";
  if (/^[（(]\s*\d+\s*[）)]/.test(t)) return "subq";
  if (/^[①②③④⑤⑥⑦⑧⑨⑩]/.test(t)) return "subq";
  if (/^[A-D]\s*[.、．:：]/.test(t)) return "option";
  if (/^[图图表]\s*\d/.test(t) || /^[图图表]\s*[一二三四五六七八九十]/.test(t) || /^图例/.test(t)) return "caption";
  if (/^共\s*\d+\s*分/.test(t)) return "score-note";
  return "body";
}

/* ---------- HTML 构件 ---------- */

function pvQ(t) {
  const m = t.match(/^(\d+\s*[.、．]?)\s*(.*)/);
  return `<div class="pv-q">${m ? `<span class="pv-q-num">${esc(m[1])}</span> ${esc(m[2])}` : esc(t)}</div>`;
}

function pvTable(rows) {
  const r = rows.map((row, ri) =>
    `<tr>${(row || []).map((c, ci) => `<td${ri === 0 ? ' class="pv-th"' : ''}>${esc(c)}</td>`).join("")}</tr>`).join("");
  return `<table class="pv-table"><tbody>${r}</tbody></table>`;
}

function pvStudentTable() {
  return `<table class="pv-table pv-table-4"><tbody><tr><td class="pv-th">姓名</td><td class="pv-th">班级</td><td class="pv-th">学号</td><td class="pv-th">座位号</td></tr></tbody></table>`;
}

function pvScoreTable() {
  const cells = ["题号", "一", "二", "三", "四", "五", "总分"]
    .map(x => `<td class="pv-th">${esc(x)}</td>`).join("");
  return `<table class="pv-table pv-table-7"><tbody><tr>${cells}</tr><tr>${"<td></td>".repeat(7)}</tr></tbody></table>`;
}

function pvAnswerGrid(count) {
  const cols = 6;
  const rows = Math.ceil(count / (cols - 1));
  let out = "";
  for (let r = 0; r < rows; r++) {
    const start = r * (cols - 1) + 1;
    const nums = [];
    for (let c = 0; c < cols - 1; c++) if (start + c <= count) nums.push(start + c);
    const pad = cols - 1 - nums.length;
    out += `<table class="pv-table pv-table-6"><tbody><tr><td class="pv-th">题号</td>${nums.map(n => `<td>${n}</td>`).join("")}${"<td></td>".repeat(pad)}</tr>` +
           `<tr><td class="pv-th">答案</td>${"<td></td>".repeat(nums.length)}${"<td></td>".repeat(pad)}</tr></tbody></table>`;
  }
  return out;
}

function pvAnswerArea(lines) {
  const n = Math.max(3, Math.min(14, lines || 6));
  let out = `<table class="pv-table pv-answer-area"><tbody><tr><td class="pv-ans-cell">`;
  for (let i = 0; i < n; i++) out += `<div class="pv-ans-line">＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿＿</div>`;
  out += `</td></tr></tbody></table>`;
  return out;
}

function pushImgs(h, el, imageBase) {
  if (!el.imgRefs) return;
  for (const fn of el.imgRefs) {
    h.push(`<div class="pv-img"><img src="${esc(imageBase + "/" + encodeURIComponent(fn))}" alt="${esc(fn)}"></div>`);
  }
}

module.exports = { generatePreviewHtml };
