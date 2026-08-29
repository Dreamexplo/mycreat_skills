/**
 * app.js — 试卷排版美化系统 前端逻辑 v2.2
 *
 * 升级：
 *   - 排版预览：/api/preview 镜像 docx 排版效果（HTML）
 *   - 编辑内容：按标签分组、每段改标签、新增自定义标签、切分/合并/删除段落
 *   - 自定义模板：试卷标题/考试信息/卷标题/答题卡/参考答案/页眉/结束标记/主题色/注意事项，基于标签系统生效
 *   - 题型分组以标签为准（q-mc/q-nc/nonmc-lead），不遗漏、不错分
 */

const state = {
  file: null, filePath: null, uploadName: null, parsedData: null,
  selectedTemplate: null,
  edited: null,                 // [{text, tag, points, group}]
  customTags: [],
  templateOpts: defaultTemplateOpts(),
  formattedBlob: null
};

function defaultTemplateOpts() {
  return {
    subject: "", level: "",
    title: "",                 // 试卷标题（空=“{学科}试卷”）
    infoLine: "",              // 考试信息行
    part1Title: "",            // 第Ⅰ卷标题（空=自动“第Ⅰ卷 选择题（共{count}题）”）
    part2Title: "",            // 第Ⅱ卷标题（空=自动）
    cardTitle: "",             // 答题卡标题（空=“答  题  卡”）
    answerTitle: "",           // 参考答案标题
    showCard: true,
    showAnswer: true,
    showHeader: true,
    endMark: true,
    themeColor: "#2B579A",
    notices: ""                // 注意事项，每行一条
  };
}

/* ---------- 标签元数据 ---------- */
const TAG_META = {
  meta: "卷头信息", "sec-i": "第Ⅰ卷标题", "sec-ii": "第Ⅱ卷标题", major: "大题标题",
  "read-materials": "材料阅读", material: "材料段", "q-mc": "选择题", "q-nc": "非选择题",
  "nonmc-lead": "非选题引导", subq: "子题", option: "选项", caption: "图题",
  legend: "图例", "score-note": "分值说明", answer: "答案内容", body: "正文"
};
const TAG_ORDER = Object.keys(TAG_META);

function tagName(tag) { return TAG_META[tag] || tag || "正文"; }

/* ---------- DOM ---------- */
const $ = s => document.querySelector(s);
const uploadZone = $("#uploadZone");
const fileInput = $("#fileInput");
const fileInfo = $("#fileInfo");
const fileName = $("#fileName");
const fileSize = $("#fileSize");
const pasteToggle = $("#pasteToggle");
const pasteBox = $("#pasteBox");
const pasteText = $("#pasteText");
const parsePasteBtn = $("#parsePasteBtn");
const templateSelect = $("#templateSelect");
const templateHint = $("#templateHint");
const formatBtn = $("#formatBtn");
const downloadBtn = $("#downloadBtn");
const statusLog = $("#statusLog");
const previewContent = $("#previewContent");
const tabs = document.querySelectorAll(".tab");
const saveEditBtn = $("#saveEditBtn");
const loadEditBtn = $("#loadEditBtn");
const loadEditInput = $("#loadEditInput");

/* 模板设置控件 */
const tmpl = {};
["tmpl-title", "tmpl-info", "tmpl-part1", "tmpl-part2", "tmpl-cardTitle", "tmpl-answerTitle", "tmpl-notices", "tmpl-theme"]
  .forEach(id => tmpl[id] = document.getElementById(id));
["tmpl-showCard", "tmpl-showAnswer", "tmpl-showHeader", "tmpl-endMark"].forEach(id => tmpl[id] = document.getElementById(id));
const tmplResetBtn = $("#tmplResetBtn");
const tmplSaveBtn = $("#tmplSaveBtn");
const tmplLoadBtn = $("#tmplLoadBtn");
const tmplLoadInput = $("#tmplLoadInput");

function log(msg, type = "idle") {
  const p = document.createElement("p");
  p.className = `status-item ${type}`;
  if (type === "loading") p.innerHTML = `<span class="loading-spinner"></span>${msg}`;
  else p.textContent = `[${new Date().toLocaleTimeString()}] ${msg}`;
  statusLog.appendChild(p);
  statusLog.scrollTop = statusLog.scrollHeight;
}
function showError(msg) { log(msg, "error"); }
function showSuccess(msg) { log(msg, "success"); }
function showWarning(msg) { log(msg, "idle"); }
function fmtSize(bytes) {
  if (bytes < 1024) return bytes + " B";
  if (bytes < 1048576) return (bytes / 1024).toFixed(1) + " KB";
  return (bytes / 1048576).toFixed(1) + " MB";
}

/* ==================== 上传 ==================== */
uploadZone.addEventListener("click", () => fileInput.click());
uploadZone.addEventListener("dragover", e => { e.preventDefault(); uploadZone.classList.add("dragover"); });
uploadZone.addEventListener("dragleave", () => uploadZone.classList.remove("dragover"));
uploadZone.addEventListener("drop", e => { e.preventDefault(); uploadZone.classList.remove("dragover"); if (e.dataTransfer.files.length > 0) handleFile(e.dataTransfer.files[0]); });
fileInput.addEventListener("change", () => { if (fileInput.files.length > 0) handleFile(fileInput.files[0]); });

pasteToggle.addEventListener("click", () => pasteBox.classList.toggle("hidden"));
parsePasteBtn.addEventListener("click", async () => {
  const text = pasteText.value;
  if (!text.trim()) { showError("请先粘贴文本"); return; }
  state.file = null; state.filePath = null; state.uploadName = null;
  log("正在解析粘贴文本...", "loading");
  try {
    const res = await fetch("/api/parse-text", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ text })
    });
    const result = await res.json();
    if (!result.success) { showError(`解析失败: ${result.error}`); return; }
    onParsed(result.data);
    showSuccess(`文本解析完成: ${result.data.paragraphs.length} 段`);
  } catch (err) { showError(`解析失败: ${err.message}`); }
});

function handleFile(file) {
  if (!/\.(docx|txt|md)$/i.test(file.name)) { showError("仅支持 .docx / .txt / .md"); return; }
  state.file = file;
  fileName.textContent = file.name;
  fileSize.textContent = fmtSize(file.size);
  fileInfo.classList.remove("hidden");
  uploadZone.querySelector(".upload-text").textContent = "文件已选择";
  log(`已选择: ${file.name}`, "success");
  loadTemplates();
  uploadAndParse(file);
}

/* ==================== 模板 ==================== */
async function loadTemplates() {
  try {
    const res = await fetch("/api/templates");
    const data = await res.json();
    templateSelect.innerHTML = '<option value="">— 请选择排版模板 —</option>';
    if (data.templates && data.templates.length > 0) {
      const groups = {};
      data.templates.forEach(t => { if (!groups[t.level]) groups[t.level] = []; groups[t.level].push(t); });
      for (const [level, templates] of Object.entries(groups)) {
        const optgroup = document.createElement("optgroup");
        optgroup.label = level;
        templates.forEach(t => {
          const opt = document.createElement("option");
          opt.value = `${t.level}/${t.subject}`;
          opt.textContent = t.subject;
          optgroup.appendChild(opt);
        });
        templateSelect.appendChild(optgroup);
      }
      templateSelect.disabled = false;
      templateHint.textContent = `共 ${data.templates.length} 个模板可用`;
    }
  } catch (e) { showError("加载模板失败"); }
}

/* ==================== 解析 ==================== */
async function uploadAndParse(file) {
  const formData = new FormData();
  formData.append("file", file);
  log("正在解析文档...", "loading");
  previewContent.innerHTML = `<div class="preview-placeholder"><div class="loading-spinner" style="width:32px;height:32px;border-width:3px;margin-bottom:12px;"></div><p>正在解析...</p></div>`;
  try {
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const result = await res.json();
    if (!result.success) {
      showError(`解析失败: ${result.error}`);
      previewContent.innerHTML = `<div class="preview-placeholder"><p style="color:#dc3545;">解析失败</p><p class="placeholder-hint">${result.error}</p></div>`;
      return;
    }
    onParsed(result.data);
    showSuccess(`解析完成: ${result.data.paragraphs.length} 段, ${result.data.imageCount} 张图片`);
  } catch (err) { showError(`上传失败: ${err.message}`); }
}

function onParsed(data) {
  state.parsedData = data;
  state.filePath = data.filePath;
  state.uploadName = data.uploadName;
  state.edited = data.paragraphs.map(p => ({
    text: p.text, tag: p.tag || "body", points: null, group: null
  }));
  formatBtn.disabled = false;
  if (saveEditBtn) saveEditBtn.disabled = false;
  if (loadEditBtn) loadEditBtn.disabled = false;
  syncTemplateOptsSubject();
  renderTemplateSettings();
  showParsedPreview("parsed");
  tabs.forEach(t => t.classList.remove("active"));
  document.querySelector('[data-tab="parsed"]')?.classList.add("active");
}

function syncTemplateOptsSubject() {
  const tv = templateSelect.value;
  if (tv) {
    const [level, subject] = tv.split("/");
    state.templateOpts.level = level;
    state.templateOpts.subject = subject;
  }
}
templateSelect.addEventListener("change", () => {
  syncTemplateOptsSubject();
  renderTemplateSettings();
  showSuccess(`已选择模板：${templateSelect.value}（可继续在下方自定义）`);
});

/* ==================== 标签页 ==================== */
tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    if (state.parsedData) showParsedPreview(tab.dataset.tab);
  });
});

function showParsedPreview(tab) {
  if (!state.parsedData) return;
  if (tab === "parsed") renderParsed();
  else if (tab === "edit") renderEdited();
  else if (tab === "images") renderImages();
  else if (tab === "structure") renderStructure();
  else if (tab === "preview") renderPreview();
}

function paraClass(t) {
  const text = t || "";
  if (/^第[ⅠI]/i.test(text)) return "section";
  if (/^第[ⅡII]/i.test(text)) return "section";
  if (/^[一二三四五六七八九十]+、/.test(text)) return "header";
  if (/^\d+\s*[.、．]/.test(text) && /分[）)]/.test(text)) return "question";
  if (/^\d+\s*[.、．]/.test(text) && text.length < 160) return "question";
  if (/^[A-D]\s*[.、．:：]/.test(text)) return "option";
  if (/^材料/.test(text) || /^阅读/.test(text)) return "material";
  if (/^参考答/.test(text) || /^评分标准/.test(text)) return "answer";
  return "body";
}

function renderParsed() {
  const data = state.parsedData;
  let html = "";
  const count = {};
  data.paragraphs.forEach(p => {
    const t = p.text || "";
    if (!t) return;
    const cls = paraClass(t);
    count[cls] = (count[cls] || 0) + 1;
    html += `<div class="parsed-paragraph type-${cls}">${escHtml(t.slice(0, 140))}</div>`;
  });
  previewContent.innerHTML = `<div style="margin-bottom:12px;font-size:12px;color:#888;">共 ${data.paragraphs.length} 段 | ${Object.entries(count).map(([k, v]) => `${k}:${v}`).join(' ')}</div><div class="parsed-list">${html}</div>`;
}

function renderImages() {
  const data = state.parsedData;
  if (data.imageCount === 0) {
    previewContent.innerHTML = `<div class="preview-placeholder"><p>未检测到图片资源</p></div>`;
    return;
  }
  let html = '<div style="padding:20px;text-align:center;color:#888;"><p>共 ' + data.imageCount + ' 张图片（排版时自动嵌入原文位置，按原始比例缩放）</p><ul style="list-style:none;margin-top:10px;">';
  data.imageNames.forEach(n => { html += '<li style="padding:4px 0;">🖼 ' + n + '</li>'; });
  html += '</ul></div>';
  previewContent.innerHTML = html;
}

function renderStructure() {
  const s = state.parsedData.structure;
  const tagCount = {};
  (state.edited || []).forEach(it => { const k = tagName(it.tag); tagCount[k] = (tagCount[k] || 0) + 1; });
  let html = '<div class="structure-tree">';
  html += `<div class="structure-node level-0">📋 卷头: ${s.header.length} 段</div>`;
  s.sections.forEach(sec => html += `<div class="structure-node level-1">📑 ${escHtml(sec.title)}</div>`);
  html += `<div class="structure-node level-0">❓ 选择题(标签): ${tagCount['选择题'] || 0} 道</div>`;
  html += `<div class="structure-node level-0">📄 非选择题(标签): ${(tagCount['非选择题'] || 0) + (tagCount['非选题引导'] || 0)} 道</div>`;
  html += `<div class="structure-node level-0">📄 材料: ${s.materials.length} 段</div>`;
  html += `<div class="structure-node level-0">✅ 参考答案: ${s.answerSection ? s.answerSection.paragraphs.length + '段' : '无'}</div>`;
  html += `<div class="structure-node level-0">🖼 图片: ${state.parsedData.imageCount} 张</div>`;
  html += `<div class="structure-node level-1" style="font-size:12px;color:#888;">标签分布：${Object.entries(tagCount).map(([k, v]) => `${k}:${v}`).join(' · ')}</div>`;
  html += '</div>';
  previewContent.innerHTML = html;
}

/* ==================== 编辑内容（标签系统） ==================== */
function allTagOptions() {
  const list = [...TAG_ORDER, ...state.customTags];
  return list.filter((v, i) => list.indexOf(v) === i);
}

function renderEdited() {
  if (!state.parsedData) return;
  const items = state.edited;
  const optionsHtml = allTagOptions().map(t => `<option value="${escHtml(t)}">${escHtml(tagName(t))}</option>`).join("");

  // 按标签分组
  const groups = {};
  items.forEach((it, i) => {
    const k = (it.tag && TAG_META[it.tag]) ? it.tag : (it.tag || "body");
    if (!groups[k]) groups[k] = [];
    groups[k].push(i);
  });
  const groupOrder = [...TAG_ORDER, ...state.customTags.filter(t => !TAG_META[t])].filter(k => groups[k]);

  let html = `<div class="edit-toolbar">
    <button class="btn btn-mini-inline" id="applyEditBtn">✅ 应用到排版</button>
    <button class="btn btn-mini-inline" id="saveEditBtn2">💾 保存编辑JSON</button>
    <button class="btn btn-mini-inline" id="loadEditBtn2">📂 载入编辑JSON</button>
    <span class="edit-count">共 ${items.length} 段</span>
  </div>
  <div class="edit-tagbar">
    <input type="text" id="customTagInput2" maxlength="12" placeholder="新增自定义标签，如：加分点">
    <button class="btn btn-mini-inline" id="addCustomTagBtn2">＋ 新增标签</button>
    <select id="newTagSelect2">${optionsHtml}</select>
    <button class="btn btn-mini-inline" id="applyNewTagBtn2">应用到正文/非选题</button>
  </div>
  <div class="edit-groups">`;

  groupOrder.forEach(k => {
    const idxs = groups[k];
    html += `<div class="edit-group">
      <div class="edit-group-head" data-toggle="${escHtml(k)}">
        <span class="edit-group-badge">${escHtml(tagName(k))}</span>
        <span class="edit-group-count">${idxs.length} 段</span>
        <span class="edit-group-arrow">▾</span>
      </div>
      <div class="edit-group-body" data-group="${escHtml(k)}">`;
    idxs.forEach(i => {
      const it = items[i];
      const hasImg = state.parsedData.paragraphs[i] && state.parsedData.paragraphs[i].imgRefs && state.parsedData.paragraphs[i].imgRefs.length;
      const pts = it.points || ((it.text || "").match(/[（(]\s*(\d+)\s*分[）)]/) || [])[1] || "";
      const sel = optionsHtml.replace(new RegExp('value="' + it.tag.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'), 'value="' + it.tag + '" selected');
      html += `<div class="edit-item">
        <div class="edit-item-head">
          <select class="edit-tag" data-i="${i}">${sel}</select>
          <span class="edit-idx">#${i + 1}</span>
          ${hasImg ? `<span class="edit-img">🖼 ${hasImg}图</span>` : ''}
          ${pts ? `<span class="edit-pts">${pts}分</span>` : ''}
          <span class="edit-actions">
            <button type="button" class="btn-mini edit-split" data-i="${i}" title="按行拆分该段">切分</button>
            <button type="button" class="btn-mini edit-merge" data-i="${i}" title="合并到上一段">合并</button>
            <button type="button" class="btn-mini btn-mini-danger edit-del" data-i="${i}">删</button>
          </span>
        </div>
        <textarea class="edit-textarea" data-i="${i}" rows="${Math.max(2, Math.ceil((it.text || '').length / 40))}">${escHtml(it.text || '')}</textarea>
      </div>`;
    });
    html += `</div></div>`;
  });
  html += `</div>`;
  previewContent.innerHTML = html;

  previewContent.querySelectorAll(".edit-group-head").forEach(h => {
    h.addEventListener("click", () => {
      const body = previewContent.querySelector(`.edit-group-body[data-group="${CSS.escape(h.dataset.toggle)}"]`);
      if (body) body.classList.toggle("collapsed");
    });
  });
  previewContent.querySelectorAll(".edit-tag").forEach(sel => {
    sel.addEventListener("change", e => {
      const i = parseInt(e.target.dataset.i, 10);
      state.edited[i].tag = e.target.value;
      renderEdited();
    });
  });
  previewContent.querySelectorAll(".edit-textarea").forEach(ta => {
    ta.addEventListener("input", e => {
      const i = parseInt(e.target.dataset.i, 10);
      state.edited[i].text = e.target.value;
    });
  });
  previewContent.querySelectorAll(".edit-split").forEach(btn => {
    btn.addEventListener("click", e => splitItem(parseInt(e.target.closest("button").dataset.i, 10)));
  });
  previewContent.querySelectorAll(".edit-merge").forEach(btn => {
    btn.addEventListener("click", e => mergeItem(parseInt(e.target.closest("button").dataset.i, 10)));
  });
  previewContent.querySelectorAll(".edit-del").forEach(btn => {
    btn.addEventListener("click", e => deleteItem(parseInt(e.target.closest("button").dataset.i, 10)));
  });
  previewContent.querySelector("#applyEditBtn").addEventListener("click", () => showSuccess("编辑内容已应用到排版流程，点左侧「开始排版」"));
  previewContent.querySelector("#saveEditBtn2").addEventListener("click", saveEditedJson);
  previewContent.querySelector("#loadEditBtn2").addEventListener("click", () => loadEditInput.click());
  previewContent.querySelector("#addCustomTagBtn2").addEventListener("click", addCustomTagFromInput);
  previewContent.querySelector("#applyNewTagBtn2").addEventListener("click", applyNewTagToSelected);
}

function addCustomTagFromInput() {
  const inp = previewContent.querySelector("#customTagInput2");
  const v = (inp.value || "").trim();
  if (!v) return;
  if (!state.customTags.includes(v)) state.customTags.push(v);
  inp.value = "";
  renderEdited();
  showSuccess(`已新增标签「${v}」`);
}

function applyNewTagToSelected() {
  const sel = previewContent.querySelector("#newTagSelect2");
  const tag = sel.value;
  let applied = 0;
  // 应用到当前所有"正文"段落（含无选项的简答/填空，便于把普通段落归入自定义分组）
  state.edited.forEach(it => {
    if (it.tag === "body" || it.tag === "q-nc") { it.tag = tag; applied++; }
  });
  renderEdited();
  showSuccess(`已把 ${applied} 段（正文/非选择题）应用为「${tagName(tag)}」`);
}

function splitItem(i) {
  let text = state.edited[i].text || "";
  // 优先按行拆分；单行时按全角/半角分号拆分；仍单行则提示
  let parts = text.split("\n").map(l => l.trim()).filter(Boolean);
  if (parts.length <= 1) {
    parts = text.split(/[；;]/).map(s => s.trim()).filter(Boolean);
  }
  if (parts.length <= 1) { showWarning("该段没有可拆分的内容（按行或按；分号拆分）"); return; }
  const tag = state.edited[i].tag;
  const head = state.edited.slice(0, i);
  const tail = state.edited.slice(i + 1);
  state.edited = [...head, ...parts.map(l => ({ text: l, tag, points: null, group: null })), ...tail];
  renderEdited();
  showSuccess(`已拆分为 ${parts.length} 段`);
}

function mergeItem(i) {
  if (i <= 0) { showWarning("已是第一段"); return; }
  const prev = state.edited[i - 1];
  const cur = state.edited[i];
  prev.text = [prev.text, cur.text].filter(Boolean).join("\n");
  state.edited.splice(i, 1);
  renderEdited();
  showSuccess("已合并到上一段");
}

function deleteItem(i) {
  if (state.edited.length <= 1) { showWarning("至少保留一段"); return; }
  if (!confirm("删除该段？")) return;
  state.edited.splice(i, 1);
  renderEdited();
}

/* ==================== 模板设置（自定义模板） ==================== */
function renderTemplateSettings() {
  const t = state.templateOpts;
  if (tmpl["tmpl-title"]) tmpl["tmpl-title"].value = t.title || "";
  if (tmpl["tmpl-info"]) tmpl["tmpl-info"].value = t.infoLine || "";
  if (tmpl["tmpl-part1"]) tmpl["tmpl-part1"].value = t.part1Title || "";
  if (tmpl["tmpl-part2"]) tmpl["tmpl-part2"].value = t.part2Title || "";
  if (tmpl["tmpl-cardTitle"]) tmpl["tmpl-cardTitle"].value = t.cardTitle || "";
  if (tmpl["tmpl-answerTitle"]) tmpl["tmpl-answerTitle"].value = t.answerTitle || "";
  if (tmpl["tmpl-notices"]) tmpl["tmpl-notices"].value = Array.isArray(t.notices) ? t.notices.join("\n") : (t.notices || "");
  if (tmpl["tmpl-theme"]) tmpl["tmpl-theme"].value = t.themeColor || "#2B579A";
  if (tmpl["tmpl-showCard"]) tmpl["tmpl-showCard"].checked = t.showCard !== false;
  if (tmpl["tmpl-showAnswer"]) tmpl["tmpl-showAnswer"].checked = t.showAnswer !== false;
  if (tmpl["tmpl-showHeader"]) tmpl["tmpl-showHeader"].checked = t.showHeader !== false;
  if (tmpl["tmpl-endMark"]) tmpl["tmpl-endMark"].checked = t.endMark !== false;
}

function collectTemplateOpts() {
  const t = state.templateOpts;
  if (tmpl["tmpl-title"]) t.title = tmpl["tmpl-title"].value.trim();
  if (tmpl["tmpl-info"]) t.infoLine = tmpl["tmpl-info"].value.trim();
  if (tmpl["tmpl-part1"]) t.part1Title = tmpl["tmpl-part1"].value.trim();
  if (tmpl["tmpl-part2"]) t.part2Title = tmpl["tmpl-part2"].value.trim();
  if (tmpl["tmpl-cardTitle"]) t.cardTitle = tmpl["tmpl-cardTitle"].value.trim();
  if (tmpl["tmpl-answerTitle"]) t.answerTitle = tmpl["tmpl-answerTitle"].value.trim();
  if (tmpl["tmpl-theme"]) t.themeColor = tmpl["tmpl-theme"].value || "#2B579A";
  if (tmpl["tmpl-showCard"]) t.showCard = tmpl["tmpl-showCard"].checked;
  if (tmpl["tmpl-showAnswer"]) t.showAnswer = tmpl["tmpl-showAnswer"].checked;
  if (tmpl["tmpl-showHeader"]) t.showHeader = tmpl["tmpl-showHeader"].checked;
  if (tmpl["tmpl-endMark"]) t.endMark = tmpl["tmpl-endMark"].checked;
  const raw = tmpl["tmpl-notices"] ? tmpl["tmpl-notices"].value : "";
  t.notices = raw.split("\n").map(s => s.trim()).filter(Boolean);
  return t;
}

["tmpl-title", "tmpl-info", "tmpl-part1", "tmpl-part2", "tmpl-cardTitle", "tmpl-answerTitle", "tmpl-notices", "tmpl-theme"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("input", collectTemplateOpts);
});
["tmpl-showCard", "tmpl-showAnswer", "tmpl-showHeader", "tmpl-endMark"].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener("change", collectTemplateOpts);
});
if (tmplResetBtn) tmplResetBtn.addEventListener("click", () => {
  state.templateOpts = defaultTemplateOpts();
  syncTemplateOptsSubject();
  renderTemplateSettings();
  showSuccess("模板设置已恢复默认");
});
if (tmplSaveBtn) tmplSaveBtn.addEventListener("click", () => {
  const data = { version: "2.2", templateOpts: collectTemplateOpts(), customTags: state.customTags };
  downloadText(JSON.stringify(data, null, 2), "试卷模板设置.json", "application/json");
  showSuccess("模板设置已保存");
});
if (tmplLoadBtn) tmplLoadBtn.addEventListener("click", () => tmplLoadInput.click());
if (tmplLoadInput) tmplLoadInput.addEventListener("change", e => {
  const f = e.target.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = ev => {
    try {
      const j = JSON.parse(ev.target.result);
      if (j.templateOpts) state.templateOpts = Object.assign(defaultTemplateOpts(), j.templateOpts);
      if (Array.isArray(j.customTags)) state.customTags = j.customTags;
      renderTemplateSettings();
      showSuccess("模板设置已载入");
    } catch (err) { showError("模板JSON格式不正确"); }
  };
  reader.readAsText(f);
  e.target.value = "";
});

/* ==================== 排版预览 ==================== */
async function renderPreview() {
  if (!state.edited) { previewContent.innerHTML = `<div class="preview-placeholder"><p>请先解析文档</p></div>`; return; }
  previewContent.innerHTML = `<div class="preview-placeholder"><div class="loading-spinner" style="width:32px;height:32px;border-width:3px;margin-bottom:12px;"></div><p>正在生成排版预览...</p></div>`;
  try {
    const items = state.edited.map(it => ({ text: it.text, tag: it.tag, points: it.points, group: it.group }));
    const body = {
      templateOpts: Object.assign({}, collectTemplateOpts(), { fileName: state.parsedData.fileName, uploadName: state.uploadName }),
      items
    };
    if (state.filePath) body.filePath = state.filePath;
    const res = await fetch("/api/preview", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body)
    });
    const j = await res.json();
    if (!j.success) throw new Error(j.error || "预览失败");
    const doc = `<!doctype html><meta charset="utf-8"><style>${PV_CSS}</style><body class="pv-body-root">${j.html}</body>`;
    previewContent.innerHTML = `<iframe class="preview-iframe" sandbox="allow-same-origin" srcdoc="${attrEscape(doc)}"></iframe>`;
  } catch (err) {
    showError(`预览失败: ${err.message}`);
    previewContent.innerHTML = `<div class="preview-placeholder"><p style="color:#dc3545;">预览失败</p><p class="placeholder-hint">${escHtml(err.message)}</p></div>`;
  }
}

/* ==================== 排版 ==================== */
formatBtn.addEventListener("click", async () => {
  if (!state.parsedData) { showError("请先解析文档"); return; }
  const tv = templateSelect.value;
  if (!tv) { showError("请选择模板"); return; }
  const [level, subject] = tv.split("/");
  collectTemplateOpts();
  state.templateOpts.level = level;
  state.templateOpts.subject = subject;

  formatBtn.disabled = true;
  formatBtn.textContent = "⏳ 排版中...";
  log("正在应用模板排版...", "loading");

  try {
    const items = state.edited.map(it => ({ text: it.text, tag: it.tag, points: it.points, group: it.group }));
    const templateOpts = Object.assign({}, state.templateOpts, { fileName: state.parsedData.fileName, uploadName: state.uploadName });
    let res;
    if (state.filePath) {
      res = await fetch("/api/format-direct", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ filePath: state.filePath, templateOpts, items })
      });
    } else {
      res = await fetch("/api/format-txt", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: "", templateOpts, items })
      });
    }
    if (!res.ok) { throw new Error((await res.json()).error || "排版失败"); }

    state.formattedBlob = await res.blob();
    showSuccess(`排版完成！(${fmtSize(state.formattedBlob.size)})`);
    downloadBtn.classList.remove("hidden");
    formatBtn.textContent = "✅ 排版完成";
    formatBtn.disabled = false;
  } catch (err) {
    showError(`排版失败: ${err.message}`);
    formatBtn.textContent = "✨ 开始排版";
    formatBtn.disabled = false;
  }
});

downloadBtn.addEventListener("click", () => {
  if (!state.formattedBlob) return;
  const url = URL.createObjectURL(state.formattedBlob);
  const a = document.createElement("a");
  a.href = url;
  const name = (state.file && state.file.name) || (state.parsedData && state.parsedData.fileName) || "试卷";
  a.download = `排版美化_${name.replace(/\.(docx|txt|md)$/i, "")}.docx`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  showSuccess("文档下载中");
});

/* ==================== 编辑 JSON 保存/载入 ==================== */
function saveEditedJson() {
  if (!state.parsedData) { showError("请先解析文档"); return; }
  const data = {
    version: "2.2",
    fileName: state.parsedData.fileName,
    format: state.parsedData.format,
    items: state.edited,
    templateOpts: collectTemplateOpts(),
    customTags: state.customTags
  };
  downloadText(JSON.stringify(data, null, 2), `编辑内容_${(state.parsedData.fileName || "试卷").replace(/\.(docx|txt|md)$/i, "")}.json`, "application/json");
  showSuccess("编辑内容JSON已保存");
}

function loadEditedJson(file) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target.result);
      if (data.version === "2.2" && Array.isArray(data.items)) {
        state.edited = data.items.map(it => ({ text: it.text, tag: it.tag || "body", points: it.points || null, group: it.group || null }));
        if (data.templateOpts) state.templateOpts = Object.assign(defaultTemplateOpts(), data.templateOpts);
        if (Array.isArray(data.customTags)) state.customTags = data.customTags;
        if (state.parsedData) {
          data.items.forEach((it, i) => { if (state.parsedData.paragraphs[i]) state.parsedData.paragraphs[i].text = it.text; });
        }
        renderTemplateSettings();
        renderEdited();
        showSuccess(`已载入 ${data.items.length} 段编辑内容`);
      } else if (Array.isArray(data.texts)) {
        state.edited = data.texts.map(t => ({ text: t, tag: "body", points: null, group: null }));
        if (state.parsedData) {
          data.texts.forEach((t, i) => { if (state.parsedData.paragraphs[i]) state.parsedData.paragraphs[i].text = t; });
        }
        renderEdited();
        showSuccess("已载入旧版编辑JSON（标签待重新分类）");
      } else {
        throw new Error("bad format");
      }
    } catch (err) { showError("编辑JSON格式不正确"); }
  };
  reader.readAsText(file);
}

if (saveEditBtn) saveEditBtn.addEventListener("click", saveEditedJson);
if (loadEditBtn) loadEditBtn.addEventListener("click", () => loadEditInput.click());
if (loadEditInput) loadEditInput.addEventListener("change", e => {
  if (e.target.files[0]) loadEditedJson(e.target.files[0]);
  e.target.value = "";
});

function downloadText(text, filename, mime) {
  const blob = new Blob([text], { type: mime || "text/plain" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function escHtml(str) {
  const d = document.createElement("div");
  d.textContent = str == null ? "" : str;
  return d.innerHTML;
}

/** 属性值转义（用于 srcdoc 等属性，必须转义双引号） */
function attrEscape(str) {
  return String(str == null ? "" : str)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

/* ==================== 预览样式 ==================== */
const PV_CSS = `
  body { background:#f2f2f2; margin:0; padding:24px; font-family:"Microsoft YaHei","SimSun",sans-serif; }
  .pv-page { background:#fff; width:794px; min-height:1123px; margin:0 auto; padding:40px; box-sizing:border-box; box-shadow:0 2px 12px rgba(0,0,0,.15); color:#222; }
  .pv-title { text-align:center; font-size:30px; font-weight:700; font-family:"SimHei",sans-serif; margin:18px 0 4px; }
  .pv-info { text-align:center; font-size:14px; color:#555; margin-bottom:18px; }
  .pv-notice-head { font-weight:700; margin:10px 0 4px; }
  .pv-notice { text-indent:2em; font-size:14px; line-height:1.8; }
  .pv-pagebreak { border-top:2px dashed #bbb; margin:18px 0; font-size:0; }
  .pv-section { text-align:center; font-size:22px; font-weight:700; color:var(--pv-theme,#2B579A); border-bottom:3px solid var(--pv-theme,#2B579A); padding-bottom:6px; margin:16px 0 10px; }
  .pv-subh { font-size:18px; font-weight:700; font-family:"SimHei",sans-serif; margin:14px 0 6px; }
  .pv-lead { font-size:17px; font-weight:700; margin:10px 0 4px; }
  .pv-q { font-size:15px; line-height:1.9; margin:10px 0 2px; }
  .pv-q-num { font-weight:700; }
  .pv-opt { font-size:15px; padding-left:2em; line-height:1.8; }
  .pv-subq { font-size:15px; line-height:1.8; margin:6px 0; }
  .pv-material { font-size:15px; line-height:1.9; margin:6px 0; }
  .pv-meta { text-align:center; font-size:13px; color:#888; margin:4px 0; }
  .pv-caption { text-align:center; font-size:13px; color:#666; margin:8px 0 12px; }
  .pv-score { font-weight:700; margin:6px 0; }
  .pv-body { font-size:15px; line-height:1.9; text-indent:2em; }
  .pv-img { text-align:center; margin:10px 0; }
  .pv-img img { max-width:480px; max-height:380px; }
  .pv-table { width:100%; border-collapse:collapse; margin:8px 0; }
  .pv-table td { border:1px solid #333; text-align:center; padding:5px 8px; font-size:13px; }
  .pv-table .pv-th { background:#E8EDF2; font-weight:700; }
  .pv-card-title { text-align:center; font-size:26px; font-weight:700; font-family:"SimHei",sans-serif; margin:16px 0 8px; }
  .pv-card-info { font-size:14px; margin-bottom:14px; }
  .pv-ans-head { font-weight:700; font-family:"SimHei",sans-serif; margin:12px 0 4px; font-size:15px; }
  .pv-answer-area td { padding:6px 12px; }
  .pv-ans-line { font-size:13px; line-height:1.9; color:#666; white-space:nowrap; }
  .pv-total { font-weight:700; font-size:16px; margin:12px 0; }
  @media (max-width:900px){ .pv-page{ width:100%; padding:20px; } }
`;

log("系统就绪：上传 / 粘贴 → 标签编辑 → 排版预览 → 下载", "idle");
