/**
 * formatter.js — 试卷排版美化引擎 v2.2
 *
 * 升级点（相对 v2.1）：
 *   - 标签驱动：可传入 items[{text, tag, points}] 覆盖自动分类（编辑内容标签系统）
 *   - 自定义模板：title/infoLine/part1Title/part2Title/showCard/showAnswer/showHeader/themeColor/notices 等
 *   - 题型分组以标签为准（q-mc/q-nc/nonmc-lead），不遗漏、不错分
 */

const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell,
  Header, Footer, AlignmentType, BorderStyle, WidthType, ShadingType,
  PageNumber, PageBreak, ImageRun
} = require("docx");

const { classifyText, splitInlineOptions, isCaption } = require("./docx-parser");

const CW = 11906 - 1440 * 2; // A4 可用宽度 (DXA)

/** 当前构建配置（generateFormattedDocx 开头设置；渲染辅助函数读取） */
let CFG = { FONT: "SimSun", HEAD: "SimHei", theme: "2B579A" };
function np() { return { name: CFG.FONT, eastAsia: CFG.FONT }; }

function pointsOf(text) {
  const m = String(text || "").match(/[（(]\s*(\d+)\s*分[）)]/);
  return m ? parseInt(m[1]) : 0;
}
function numOf(text) {
  const m = String(text || "").match(/^(\d+)/);
  return m ? parseInt(m[1]) : 0;
}

/** 标签 → 渲染分支名（与 classifyText 返回类型对齐） */
function tagToCls(tag) {
  switch (tag) {
    case "q-mc": return "q-mc";
    case "q-nc": return "nonmc-q";
    case "option": return "option";
    case "major": return "major";
    case "material": return "material";
    case "read-materials": return "read-materials";
    case "meta": return "meta";
    case "sec-i": return "sec-i";
    case "sec-ii": return "sec-ii";
    case "nonmc-lead": return "nonmc-lead";
    case "subq": return "subq";
    case "caption": return "caption";
    case "legend": return "legend";
    case "score-note": return "score-note";
    case "answer": return "answer";
    default: return "body";   // 自定义标签一律按正文渲染（不丢内容）
  }
}

async function generateFormattedDocx(parsedData, templateOpts = {}) {
  const { elements, images, imageMap, structure } = parsedData;
  const items = parsedData.items;   // [{text, tag, points, group}] 与 paragraphs 对齐（可空）
  const opts = templateOpts || {};
  const subj = opts.subject || "综合";
  CFG = {
    FONT: opts.fontBody || "SimSun",
    HEAD: opts.fontHead || "SimHei",
    theme: opts.themeColor || "2B579A"
  };
  const children = [];

  // 段落元素 → items 映射（按顺序对齐，仅 para 元素）
  let itemMap = null;
  if (Array.isArray(items) && items.length === (parsedData.paragraphs || []).length) {
    itemMap = new Map();
    let pi = 0;
    for (const el of elements) {
      if (el.type === "para") itemMap.set(el, items[pi++]);
    }
  }

  // ==================================================================
  // 1. 卷头（自定义模板可改标题/考试信息/注意事项）
  // ==================================================================
  children.push(sp());
  children.push(titleLine(opts.title || `${subj}试卷`));
  children.push(infoLine(opts.infoLine));
  children.push(sp());
  children.push(studentTable());
  children.push(sp());
  children.push(scoreTable());
  children.push(sp());
  children.push(bodyN("注意事项：", { bold: true }));
  (opts.notices && opts.notices.length ? opts.notices : [
    "1. 本试卷共 __ 页，请考生检查试卷完整性。",
    "2. 选择题用2B铅笔填涂，非选择题用黑色签字笔作答。",
    "3. 综合题须结合图文材料，条理清晰，表达准确。",
    "4. 考试结束后，将答题卡交回。"
  ]).forEach(n => children.push(bodyN(n, { indent: 480 })));
  children.push(sp());

  // ==================================================================
  // 2. 内容区（逐元素处理，标签优先）
  // ==================================================================
  const contentEls = [];
  const answerEls = [];
  let inAnswer = false;
  for (const el of elements) {
    const it = itemMap ? itemMap.get(el) : null;
    if (el.type === "para" && (it && it.tag === "answer" || /参考答|评分标准/.test(el.text || ""))) inAnswer = true;
    (inAnswer ? answerEls : contentEls).push(el);
  }

  // ---- 动态统计（标签优先，回退自动分析） ----
  let mcCount = 0, nonMcCount = 0, totalNcPoints = 0, ncLeads = [];
  if (itemMap) {
    for (const it of items) {
      if (it.tag === "q-mc") mcCount++;
      else if (it.tag === "q-nc") {
        nonMcCount++;
        totalNcPoints += (it.points || pointsOf(it.text));
      } else if (it.tag === "nonmc-lead") {
        nonMcCount++;
        const p = it.points || pointsOf(it.text);
        if (p > 0) { ncLeads.push({ points: p, text: it.text }); totalNcPoints += p; }
      }
    }
  } else {
    const stat = analyzeContent(contentEls);
    mcCount = stat.mcCount; totalNcPoints = stat.totalNcPoints;
    nonMcCount = stat.nonMcCount; ncLeads = stat.leads;
  }

  let printedMcTitle = false;    // 第Ⅰ卷标题是否已输出
  let printedNonMcTitle = false; // 第Ⅱ卷标题是否已输出
  let inChoice = true;

  // 预计算各元素是否为图题（用于选择题图片默认图名）
  const contentIsCaption = contentEls.map(el =>
    el.type === "para" && isCaption(el.text.trim()));

  // 预计算：哪些小题后面跟着选项（自动路径用）
  const qHasOptions = contentEls.map((el, i) => {
    if (el.type !== "para") return false;
    if (classifyText(el.text) !== "q") return false;
    const next = contentEls.slice(i + 1, i + 4)
      .filter(e => e.type === "para")
      .map(e => classifyText(e.text));
    return next.includes("option");
  });

  /** 拆分题干行内选项（"1. 题目（　）A. 甲  B. 乙" → 题干 + 选项列表） */
  function splitQ(t) {
    const parts = splitInlineOptions(t);
    if (parts && /^\d/.test(parts[0]) && parts.length > 1) {
      return { text: parts[0], opts: parts.slice(1) };
    }
    return { text: t, opts: [] };
  }

  /** 自动生成第Ⅰ/Ⅱ卷标题（支持 {count}/{points} 占位符） */
  function autoPartTitle(key, count, points) {
    const tpl = key === 1 ? opts.part1Title : opts.part2Title;
    if (tpl) return tpl.replace(/\{count\}/g, count).replace(/\{points\}/g, points || "……");
    if (key === 1) return `第Ⅰ卷  选择题（共${count}题）`;
    return `第Ⅱ卷  非选择题（共${points ? points + "分" : "……"}）`;
  }

  for (let i = 0; i < contentEls.length; i++) {
    const el = contentEls[i];

    // ---- 表格 ----
    if (el.type === "table") {
      if (el.rows && el.rows.length > 0) {
        children.push(renderTable(el.rows));
        children.push(sp());
      }
      continue;
    }

    const t = el.text || "";
    const hasImg = el.imgRefs && el.imgRefs.length > 0;

    // ---- 纯图片段（图文对应）：只插图片，不产生空段 ----
    if (!t.trim() && hasImg) {
      imgAfter(true, el, imageMap, children);
      continue;
    }
    if (!t.trim()) continue; // 空段跳过

    // ---- 标签优先，否则自动分类 ----
    const it = itemMap ? itemMap.get(el) : null;
    const cls = (it && it.tag) ? tagToCls(it.tag) : classifyText(t);

    // ---- 卷头信息（考试时间/满分/姓名…）→ 居中灰色小字 ----
    if (cls === "meta") {
      children.push(bodyN(t, { alignment: AlignmentType.CENTER, color: "888888", size: 20 }));
      continue;
    }

    // ---- 卷标题：第Ⅰ卷 ----
    if (cls === "sec-i") {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(sectionT(t));
      printedMcTitle = true;
      continue;
    }
    // ---- 卷标题：第Ⅱ卷 ----
    if (cls === "sec-ii") {
      children.push(new Paragraph({ children: [new PageBreak()] }));
      children.push(sectionT(t));
      printedNonMcTitle = true;
      inChoice = false;
      continue;
    }
    // ---- 大题标号（一、二、三… / 第一部分 / （一）/ 第1题） ----
    if (cls === "major") {
      children.push(subH(t));
      continue;
    }
    // ---- 材料阅读引导句 / 材料段标号 ----
    if (cls === "read-materials") { children.push(subH(t)); continue; }
    if (cls === "material") {
      children.push(bodyN(t, { spacing: { before: 80, after: 20 } }));
      continue;
    }
    // ---- 非选择题大题引导句（阅读…（X分）） ----
    if (cls === "nonmc-lead") {
      ensureNonMcTitle(children, inChoice, mcCount, totalNcPoints, opts,
        () => { inChoice = false; }, () => { printedNonMcTitle = true; });
      inChoice = false;
      children.push(majorQ(t));
      imgAfter(hasImg, el, imageMap, children);
      continue;
    }
    // ---- 非选择题小题（带分值；含标签 q-nc） ----
    if (cls === "nonmc-q") {
      ensureNonMcTitle(children, inChoice, mcCount, totalNcPoints, opts,
        () => { inChoice = false; }, () => { printedNonMcTitle = true; });
      inChoice = false;
      const q = splitQ(t);
      children.push(qRun(q.text));
      q.opts.forEach(p => children.push(optRun(p)));
      imgAfter(hasImg, el, imageMap, children);
      continue;
    }
    // ---- 选择题小题（标签 q-mc 显式指定） ----
    if (cls === "q-mc") {
      if (!printedMcTitle && mcCount > 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        children.push(sectionT(autoPartTitle(1, mcCount, 0)));
        printedMcTitle = true;
      }
      const q = splitQ(t);
      children.push(qRun(q.text));
      q.opts.forEach(p => children.push(optRun(p)));
      imgAfter(hasImg, el, imageMap, children);
      if (hasImg && inChoice && i + 1 < contentEls.length && !contentIsCaption[i + 1]) {
        children.push(capRun("相关示意图"));
      }
      continue;
    }
    // ---- 小题（无分值）：按是否带选项划分题型（自动路径） ----
    if (cls === "q") {
      const q = splitQ(t);
      const isMC = qHasOptions[i] || q.opts.length > 0;
      if (!isMC) {
        // 无选项的小题（简答/填空）→ 归入非选择题区
        ensureNonMcTitle(children, inChoice, mcCount, totalNcPoints, opts,
          () => { inChoice = false; }, () => { printedNonMcTitle = true; });
        inChoice = false;
        children.push(qRun(q.text));
        imgAfter(hasImg, el, imageMap, children);
        continue;
      }
      if (!printedMcTitle && mcCount > 0) {
        children.push(new Paragraph({ children: [new PageBreak()] }));
        children.push(sectionT(autoPartTitle(1, mcCount, 0)));
        printedMcTitle = true;
      }
      children.push(qRun(q.text));
      q.opts.forEach(p => children.push(optRun(p)));
      imgAfter(hasImg, el, imageMap, children);
      if (hasImg && inChoice && i + 1 < contentEls.length && !contentIsCaption[i + 1]) {
        children.push(capRun("相关示意图"));
      }
      continue;
    }
    // ---- 子题 (1)(2)(3)/①② ----
    if (cls === "subq") { children.push(subQ(t)); continue; }
    // ---- 选项（含同段多选项拆分） ----
    if (cls === "option") {
      const parts = splitInlineOptions(t);
      (parts || [t]).forEach(p => children.push(optRun(p)));
      continue;
    }
    // ---- 图题/表题/图例 ----
    if (cls === "caption" || cls === "legend") { children.push(capRun(t)); continue; }
    // ---- 总分说明等 ----
    if (cls === "score-note") { children.push(bodyN(t, { bold: true })); continue; }

    // ---- 兜底：普通正文（绝不丢内容） ----
    children.push(bodyN(t, { indent: 480 }));
    imgAfter(hasImg, el, imageMap, children);
    if (hasImg && inChoice && i + 1 < contentEls.length && !contentIsCaption[i + 1]) {
      children.push(capRun("相关示意图"));
    }
  }

  // ==================================================================
  // 3. 答题卡（自定义模板可开关/改标题）
  // ==================================================================
  if (opts.showCard !== false) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(centered(opts.cardTitle || "答  题  卡", 36));
    children.push(bodyN(`考试科目：${subj}　　姓名：____________　　班级：____________　　学号：____________`, { spacing: { before: 40, after: 160 } }));

    if (mcCount > 0) {
      children.push(subH(`一、选择题（共${mcCount}题）`));
      const answerGrids = buildAnswerGrid(mcCount);
      answerGrids.forEach(g => { g.forEach(item => children.push(item)); });
      children.push(sp());
    }

    // ---- 非选择题分组（标签优先，回退自动） ----
    let ncGroups = null;
    let nonMcQs = [];
    if (itemMap) {
      let cur = null;
      for (const it of items) {
        if (it.tag === "nonmc-lead") {
          cur = { points: it.points || pointsOf(it.text), questions: [] };
          if (!ncGroups) ncGroups = [];
          ncGroups.push(cur);
        } else if (it.tag === "q-nc") {
          const q = { num: numOf(it.text), points: it.points || pointsOf(it.text), text: it.text };
          nonMcQs.push(q);
          if (cur) cur.questions.push(q);
        }
      }
    } else {
      nonMcQs = (structure && structure.nonChoiceQuestions && structure.nonChoiceQuestions.length > 0)
        ? structure.nonChoiceQuestions
        : extractNonChoiceFromElements(contentEls);
      ncGroups = groupNonChoiceQuestions(contentEls, nonMcQs);
    }

    const totalForCard = totalNcPoints || (nonMcQs.length ? nonMcQs.reduce((s, q) => s + (q.points || 0), 0) : 0);
    children.push(subH(`二、非选择题（共${totalForCard ? totalForCard + "分" : (nonMcCount ? nonMcCount + "题" : "")}）`));

    if (ncGroups && ncGroups.length > 0) {
      ncGroups.forEach((g, gi) => {
        const label = g.questions && g.questions.length
          ? `第${g.questions[0].num}题（${g.points}分）`
          : `第${gi + 1}题（${g.points}分）`;
        children.push(answerHeader(label));
        children.push(answerArea(answerLines(g.points)));
        children.push(sp());
      });
    } else if (nonMcQs.length > 0) {
      nonMcQs.forEach(q => {
        children.push(answerHeader(`第${q.num}题（${q.points}分）`));
        children.push(answerArea(answerLines(q.points)));
        children.push(sp());
      });
    } else if (ncLeads.length > 0) {
      ncLeads.forEach((q, i) => {
        children.push(answerHeader(`第${i + 1}题（${q.points}分）`));
        children.push(answerArea(answerLines(q.points)));
        children.push(sp());
      });
    } else if (nonMcCount > 0) {
      for (let n = 1; n <= nonMcCount; n++) {
        children.push(answerHeader(`第${n}题`));
        children.push(answerArea(8));
        children.push(sp());
      }
    } else {
      children.push(answerArea(14));
      children.push(sp());
    }
    children.push(bodyN("总分：____ / 100分", { bold: true, size: 28 }));
  }

  // ==================================================================
  // 4. 参考答案（自定义模板可开关/改标题）
  // ==================================================================
  if (answerEls.length > 0 && opts.showAnswer !== false) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    children.push(centered(opts.answerTitle || "参考答案与评分标准", 32));

    const mcAnswerMap = {};
    const structured = [];
    let hasMcSection = false;
    let hasExplicitMcHeading = false;

    for (const el of answerEls) {
      if (el.type !== "para") continue;
      const t = el.text.trim();
      if (!t) continue;
      if (t.includes("选择题")) hasExplicitMcHeading = true;
      if (/^\d+\s*[.、．]\s*[A-D]/.test(t)) hasMcSection = true;
    }
    if (hasMcSection && !hasExplicitMcHeading) {
      structured.push({ type: "section", data: "一、选择题" });
    }

    for (const el of answerEls) {
      if (el.type === "table") {
        if (el.rows && el.rows.length > 0) structured.push({ type: "table", data: el });
        continue;
      }
      const t = el.text.trim();
      if (!t) continue;
      if (/^参考答/.test(t) && t.length < 20 && !/^\d/.test(t)) continue;

      const hasMcAnswer = /^\d+\s*[.、．]\s*[A-D]/.test(t);
      if (hasMcAnswer) {
        for (const lm of t.matchAll(/(\d+)\s*[.、．]\s*([A-D])/g)) {
          mcAnswerMap[parseInt(lm[1])] = lm[2];
        }
      }

      const cls = classifyText(t);
      if (cls === "nonmc-q") { structured.push({ type: "qHeader", data: t }); continue; }
      if (cls === "subq") { structured.push({ type: "subQ", data: t }); continue; }
      if (cls === "major") { structured.push({ type: "section", data: t }); continue; }
      // 选择题答案行（数字+字母混排）或普通正文
      structured.push({ type: "body", data: t });
    }

    for (const item of structured) {
      switch (item.type) {
        case "section": {
          children.push(subH(item.data));
          if (item.data.includes("选择题")) {
            const sorted = Object.entries(mcAnswerMap).sort((a, b) => parseInt(a[0]) - parseInt(b[0]));
            if (sorted.length > 0) {
              children.push(buildAnswerTable(sorted));
              children.push(sp());
            }
          }
          break;
        }
        case "qHeader": {
          const m = item.data.match(/^(\d+\s*[.、．]?)\s*(.*)/);
          const num = m ? m[1] : item.data;
          const rest = m && m[2] ? m[2] : "";
          children.push(new Paragraph({
            spacing: { before: 100, after: 40 },
            children: [
              new TextRun({ text: num, font: np(), size: 24, bold: true }),
              ...(rest ? [new TextRun({ text: rest, font: np(), size: 24 })] : [])
            ]
          }));
          break;
        }
        case "subQ": {
          const m = item.data.match(/^([（(]\s*\d+\s*[）)])\s*(.*)/);
          const label = m ? m[1] : item.data;
          const body = m ? m[2] : "";
          children.push(new Paragraph({
            spacing: { line: 360, before: 60, after: 40 },
            children: [
              new TextRun({ text: label, font: np(), size: 24, bold: true }),
              ...(body ? [new TextRun({ text: body, font: np(), size: 24 })] : [])
            ]
          }));
          break;
        }
        case "table":
          if (item.data.rows.length > 0) children.push(renderTable(item.data.rows));
          children.push(sp());
          break;
        case "body": {
          const cleanText = item.data.replace(/^-\s+/, '');
          children.push(bodyN(cleanText, { indent: 480 }));
          break;
        }
      }
    }
  }

  // 结束标记
  if (templateOpts.endMark !== false) {
    children.push(sp());
    children.push(new Paragraph({
      spacing: { before: 200 },
      border: { top: { style: BorderStyle.SINGLE, size: 2, color: "999999", space: 4 } },
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text: "— 试卷结束 —", font: np(), size: 24, color: "999999" })]
    }));
  }

  // ==================================================================
  // 构建文档
  // ==================================================================
  const sectionProps = {
    properties: {
      page: {
        size: { width: 11906, height: 16838 },
        margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 }
      }
    },
    footers: {
      default: new Footer({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [
            new TextRun({ text: "第 ", font: { name: "Times New Roman" }, size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.CURRENT], font: { name: "Times New Roman" }, size: 18, color: "999999" }),
            new TextRun({ text: " 页 / 共 ", font: { name: "Times New Roman", eastAsia: CFG.FONT }, size: 18, color: "999999" }),
            new TextRun({ children: [PageNumber.TOTAL_PAGES], font: { name: "Times New Roman" }, size: 18, color: "999999" }),
            new TextRun({ text: " 页", font: { name: "Times New Roman", eastAsia: CFG.FONT }, size: 18, color: "999999" })
          ]
        })]
      })
    },
    children
  };
  // 页眉可自定义模板开关（默认开启，文字 = 试卷标题）
  if (opts.showHeader !== false) {
    sectionProps.headers = {
      default: new Header({
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: opts.title || `${subj}试卷`, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size: 18, color: "999999" })]
        })]
      })
    };
  }

  const doc = new Document({
    styles: { default: { document: { run: { font: { name: CFG.FONT, eastAsia: CFG.FONT }, size: 24 } } } },
    sections: [sectionProps]
  });

  return Packer.toBuffer(doc);
}

/* ==================================================================
 * 内容统计
 * ================================================================== */

function analyzeContent(contentEls) {
  let mcCount = 0, nonMcCount = 0, totalNcPoints = 0;
  const leads = []; // 非选择题大题引导句（阅读…（X分））
  const paras = contentEls.filter(e => e.type === "para").map(e => e.text.trim()).filter(Boolean);
  for (let i = 0; i < paras.length; i++) {
    const t = paras[i];
    const cls = classifyText(t);
    if (cls === "q") {
      // 看后面 3 段是否有选项，或题干内联选项
      const next = paras.slice(i + 1, i + 4).map(classifyText);
      const inline = splitInlineOptions(t);
      const hasInline = !!(inline && /^\d/.test(inline[0]) && inline.length > 1);
      if (next.includes("option") || hasInline) {
        mcCount++;
      } else {
        nonMcCount++; // 无选项小题（简答/填空）→ 非选择题
      }
    } else if (cls === "nonmc-q") {
      nonMcCount++;
      const m = t.match(/[（(]\s*(\d+)\s*分[）)]/);
      if (m) totalNcPoints += parseInt(m[1]);
    } else if (cls === "nonmc-lead") {
      nonMcCount++;
      const m = t.match(/[（(]\s*(\d+)\s*分[）)]/);
      if (m) {
        leads.push({ points: parseInt(m[1]), text: t });
        totalNcPoints += parseInt(m[1]);
      }
    }
  }
  return { mcCount, nonMcCount, totalNcPoints, leads };
}

/** 输出第Ⅱ卷标题（首次遇到非选择题时；支持自定义模板 part2Title） */
function ensureNonMcTitle(children, inChoice, mcCount, totalNcPoints, opts, markInChoice, markPrinted) {
  if (inChoice) {
    children.push(new Paragraph({ children: [new PageBreak()] }));
    const tpl = opts && opts.part2Title;
    const title = tpl
      ? tpl.replace(/\{points\}/g, totalNcPoints || "……")
      : `第Ⅱ卷  非选择题（共${totalNcPoints ? totalNcPoints + "分" : "……"}）`;
    children.push(sectionT(title));
    children.push(sp());
    markInChoice();
    markPrinted();
  }
}

/* ==================================================================
 * 渲染辅助
 * ================================================================== */

function sp() {
  return new Paragraph({ spacing: { line: 240 }, children: [new TextRun({ text: "", size: 24 })] });
}

function centered(text, size, bold = true) {
  return new Paragraph({
    spacing: { line: 320, before: 120, after: 80 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size, bold })]
  });
}

function titleLine(text) {
  return new Paragraph({
    spacing: { before: 200, after: 0 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size: 44, bold: true })]
  });
}

function infoLine(text) {
  return new Paragraph({
    spacing: { before: 60, after: 200 }, alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: text || "（考试时间：__ 分钟  试卷满分：__ 分）", font: np(), size: 22, color: "555555" })]
  });
}

function sectionT(text) {
  return new Paragraph({
    spacing: { before: 200, after: 100 }, alignment: AlignmentType.CENTER,
    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: CFG.theme, space: 4 } },
    children: [new TextRun({ text, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size: 32, bold: true, color: CFG.theme })]
  });
}

function subH(text) {
  return new Paragraph({
    spacing: { before: 180, after: 80, line: 360 }, alignment: AlignmentType.LEFT,
    children: [new TextRun({ text, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size: 26, bold: true })]
  });
}

function bodyN(text, opts = {}) {
  const runOpts = {
    text, font: np(), size: opts.size || 24,
    ...(opts.bold ? { bold: true } : {}),
    ...(opts.color ? { color: opts.color } : {})
  };
  const paraOpts = {
    spacing: { line: 360, before: 60, after: 60 },
    ...(opts.spacing || {}),
    ...(opts.indent ? { indent: { firstLine: opts.indent } } : {}),
    ...(opts.alignment ? { alignment: opts.alignment } : {}),
    children: [new TextRun(runOpts)]
  };
  return new Paragraph(paraOpts);
}

function qRun(text) {
  const m = text.match(/^(\d+\s*[.、．]?)\s*(.*)/);
  const num = m ? m[1] : text;
  const body = m && m[2] ? m[2] : "";
  return new Paragraph({
    spacing: { line: 360, before: 100, after: 40 },
    children: [
      new TextRun({ text: num, font: np(), size: 24, bold: true }),
      new TextRun({ text: body, font: np(), size: 24 })
    ]
  });
}

function majorQ(text) {
  return new Paragraph({
    spacing: { line: 360, before: 120, after: 60 },
    children: [new TextRun({ text, font: np(), size: 28, bold: true })]
  });
}

function subQ(text) {
  const m = text.match(/^([（(]\s*\d+\s*[）)])\s*(.*)/);
  const num = m ? m[1] : "";
  const body = m && m[2] ? m[2] : "";
  return new Paragraph({
    spacing: { line: 360, before: 100, after: 60 },
    children: [
      new TextRun({ text: num, font: np(), size: 24, bold: true }),
      new TextRun({ text: body, font: np(), size: 24 })
    ]
  });
}

function optRun(text) {
  return new Paragraph({
    spacing: { line: 320, before: 20, after: 20 },
    indent: { left: 480 },
    children: [new TextRun({ text, font: np(), size: 24 })]
  });
}

function capRun(text) {
  return new Paragraph({
    spacing: { line: 320, before: 40, after: 100 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text, font: np(), size: 22, color: "666666" })]
  });
}

/* ---------- 图片：等比自适应缩放 ---------- */

function imgRun(img, dims) {
  if (!img || !img.data) return sp();
  const ext = (img.fileName || "png").replace(/^.+\./, "").replace(/^jpg$/, "jpeg");

  const MAX_W = 480, MAX_H = 400; // 参考文档的图片量级（px）
  let w = (dims && dims.w) || 480;
  let h = (dims && dims.h) || 360;
  if (w <= 0 || h <= 0) { w = 480; h = 360; }
  if (w > MAX_W) { h = Math.round(h * MAX_W / w); w = MAX_W; }
  if (h > MAX_H) { w = Math.round(w * MAX_H / h); h = MAX_H; }

  return new Paragraph({
    spacing: { before: 100, after: 60 },
    alignment: AlignmentType.CENTER,
    children: [new ImageRun({
      type: ext, data: img.data,
      transformation: { width: w, height: h },
      altText: { title: img.fileName, description: img.fileName, name: img.fileName }
    })]
  });
}

/** 有图时才插入图片（按元素自带尺寸缩放） */
function imgAfter(hasImg, el, map, children) {
  if (!hasImg || !el || !el.imgRefs) return;
  for (const fn of el.imgRefs) {
    const img = map[fn];
    if (img) {
      const dims = el.imgDims ? el.imgDims[fn] : null;
      children.push(imgRun(img, dims));
    }
  }
}

/* ---------- 表格 ---------- */

const sB = { style: BorderStyle.SINGLE, size: 1, color: "333333" };
const sBs = { top: sB, bottom: sB, left: sB, right: sB };

function renderTable(rows) {
  if (!rows || rows.length === 0) return sp();
  const colCount = Math.max(...rows.map(r => (r || []).length));
  if (colCount === 0) return sp();
  const colW = Math.floor(CW / colCount);
  const colWidths = Array(colCount).fill(colW);

  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: colWidths,
    rows: rows.map((row, ri) => new TableRow({
      children: (row || []).map((cellText, ci) => new TableCell({
        borders: sBs, width: { size: colWidths[ci], type: WidthType.DXA },
        shading: ri === 0 ? { fill: "E8EDF2", type: ShadingType.CLEAR } : undefined,
        margins: { top: 50, bottom: 50, left: 80, right: 80 },
        verticalAlign: "center",
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: cellText, font: np(), size: 22, bold: ri === 0 })]
        })]
      }))
    }))
  });
}

function studentTable() {
  const cw = Math.floor(CW / 4);
  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: [cw, cw, cw, cw],
    rows: [new TableRow({
      children: ["姓名", "班级", "学号", "座位号"].map(t => new TableCell({
        borders: sBs, width: { size: cw, type: WidthType.DXA },
        margins: { top: 40, bottom: 40, left: 80, right: 80 },
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          children: [new TextRun({ text: t, font: np(), size: 22 })]
        })]
      }))
    })]
  });
}

function scoreTable() {
  const h = ["题号", "一", "二", "三", "四", "五", "总分"];
  const w = [1400, 1400, 1400, 1400, 1400, 1400, CW - 1400 * 6];
  const hRow = new TableRow({
    children: h.map((t, i) => new TableCell({
      borders: sBs, width: { size: w[i], type: WidthType.DXA },
      margins: { top: 30, bottom: 30, left: 60, right: 60 },
      children: [new Paragraph({
        alignment: AlignmentType.CENTER,
        children: [new TextRun({ text: t, font: np(), size: 22, bold: true })]
      })]
    }))
  });
  const dRow = new TableRow({
    children: h.map((_, i) => new TableCell({
      borders: sBs, width: { size: w[i], type: WidthType.DXA },
      margins: { top: 30, bottom: 30, left: 60, right: 60 },
      children: [new Paragraph({ children: [new TextRun({ text: "", size: 22 })] })]
    }))
  });
  return new Table({ width: { size: CW, type: WidthType.DXA }, columnWidths: w, rows: [hRow, dRow] });
}

/* ---------- 答题卡 ---------- */

function buildAnswerGrid(count) {
  const result = [];
  const cols = 6;
  const cw = Math.floor(CW / cols);
  const rows = Math.ceil(count / (cols - 1));

  for (let r = 0; r < rows; r++) {
    const start = r * (cols - 1) + 1;
    const nums = [];
    for (let c = 0; c < cols - 1; c++) {
      if (start + c <= count) nums.push(start + c);
    }
    const pad = cols - 1 - nums.length;
    result.push([
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: Array(cols).fill(cw),
        rows: [new TableRow({
          children: [
            acCell("题号", cw, true),
            ...nums.map(n => acCell(String(n), cw)),
            ...Array(pad).fill(0).map(() => acCell("", cw))
          ]
        })]
      })
    ]);
    result.push([
      new Table({
        width: { size: CW, type: WidthType.DXA },
        columnWidths: Array(cols).fill(cw),
        rows: [new TableRow({
          children: [
            acCell("答案", cw, true),
            ...nums.map(() => acCell("", cw)),
            ...Array(pad).fill(0).map(() => acCell("", cw))
          ]
        })]
      }),
      sp()
    ]);
  }
  return result;
}

function acCell(text, w, isHdr = false) {
  return new TableCell({
    borders: sBs, width: { size: w, type: WidthType.DXA },
    margins: { top: 40, bottom: 40, left: 40, right: 40 },
    children: [new Paragraph({
      alignment: AlignmentType.CENTER,
      children: [new TextRun({ text, font: np(), size: 22, bold: isHdr })]
    })]
  });
}

function answerHeader(text) {
  return new Paragraph({
    spacing: { before: 120, after: 40 },
    children: [new TextRun({ text, font: { name: CFG.HEAD, eastAsia: CFG.HEAD }, size: 24, bold: true })]
  });
}

function answerLines(points) {
  const p = points || 0;
  return p >= 20 ? 14 : p >= 10 ? 10 : 6;
}

function answerArea(lines) {
  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: [CW],
    rows: [new TableRow({
      children: [new TableCell({
        borders: sBs, width: { size: CW, type: WidthType.DXA },
        margins: { top: 40, bottom: 40, left: 100, right: 100 },
        children: Array(lines).fill(0).map(() => new Paragraph({
          spacing: { line: 340 },
          children: [new TextRun({ text: "______________________________________________________________________", font: np(), size: 22 })]
        }))
      })]
    })]
  });
}

/* ---------- 非选择题分组 ---------- */

function extractNonChoiceFromElements(els) {
  const result = [];
  for (const el of els) {
    if (el.type !== "para") continue;
    const m = el.text.match(/^(\d+)\s*[.、．]?\s*.*?[（(]\s*(\d+)\s*分[）)]/);
    if (m) {
      result.push({ num: parseInt(m[1]), points: parseInt(m[2]), text: el.text });
    }
  }
  return result;
}

/** 按大题分组非选择题（阅读…分主标题 → 下属小题），返回 null 表示无法分组 */
function groupNonChoiceQuestions(contentEls, nonMcQs) {
  if (!nonMcQs || nonMcQs.length === 0) return null;

  const nonMcTextSet = new Set(nonMcQs.map(q => q.text));
  const groups = [];
  let currentGroup = null;

  for (const el of contentEls) {
    if (el.type !== "para") continue;
    const t = el.text.trim();
    if (!t) continue;

    // 主标题：可带（一）前缀，"阅读"开头、含（X分）、无前导数字
    if (/^(?:[（(][一二三四五六七八九十][）)])?\s*阅读.*?[（(]\s*(\d+)\s*分[）)]/.test(t) && !/^\d/.test(t)) {
      if (currentGroup && currentGroup.questions.length > 0) groups.push(currentGroup);
      const m = t.match(/[（(]\s*(\d+)\s*分[）)]/);
      currentGroup = { points: parseInt(m[1]), questions: [] };
      continue;
    }

    if (currentGroup && /^\d/.test(t) && nonMcTextSet.has(t)) {
      const nq = nonMcQs.find(q => q.text === t);
      if (nq) {
        currentGroup.questions.push(nq);
        nonMcTextSet.delete(t);
      }
    }
  }

  if (currentGroup && currentGroup.questions.length > 0) groups.push(currentGroup);
  return groups.length > 0 ? groups : null;
}

/* ---------- 选择题答案表格 ---------- */

function buildAnswerTable(sortedEntries) {
  const count = sortedEntries.length;
  const colW = Math.floor(CW / count);
  const b2 = { style: BorderStyle.SINGLE, size: 1, color: "333333" };
  const bs2 = { top: b2, bottom: b2, left: b2, right: b2 };

  return new Table({
    width: { size: CW, type: WidthType.DXA },
    columnWidths: Array(count).fill(colW),
    rows: [
      new TableRow({
        children: sortedEntries.map(([num]) => new TableCell({
          borders: bs2, width: { size: colW, type: WidthType.DXA },
          margins: { top: 40, bottom: 40, left: 40, right: 40 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: String(num), font: np(), size: 22 })]
          })]
        }))
      }),
      new TableRow({
        children: sortedEntries.map(([, letter]) => new TableCell({
          borders: bs2, width: { size: colW, type: WidthType.DXA },
          margins: { top: 40, bottom: 40, left: 40, right: 40 },
          children: [new Paragraph({
            alignment: AlignmentType.CENTER,
            children: [new TextRun({ text: letter, font: np(), size: 22, bold: true, color: CFG.theme })]
          })]
        }))
      })
    ]
  });
}

module.exports = { generateFormattedDocx };
