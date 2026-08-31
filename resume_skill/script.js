/* ============================================================
 * 简约简历生成器 v2.0 — 主 JavaScript 文件
 *
 * 新增能力：
 *   1. 技能词云（canvas 渲染，可切换 标签/词云 两种模式）
 *   2. 版式主题（5 套配色）+ 双栏版式
 *   3. 内容编辑更灵活：区块显示/隐藏/改名/排序，轻量 Markdown（**加粗**、- 项目符号）
 *   4. 完整 JSON 导出/导入（可选包含照片，含版本迁移）
 *   5. 编辑历史：自动快照、历史面板、恢复/删除、历史 JSON 导入导出
 *   6. 多页 PDF 导出（内容超一页自动分页）+ PNG 图片导出
 * ============================================================ */

/* ---------------- 简历模板配置 ---------------- */
const resumeTemplates = {
  'product-manager': {
    name: '产品经理', icon: 'fas fa-chart-line', color: '#2563eb',
    defaultTitle: '高级产品经理简历',
    skillSuggestions: '产品规划、用户调研、数据分析、Axure、敏捷开发、团队管理、需求分析、竞品分析、产品路线图',
    workExperienceHint: '按时间倒序列出产品相关工作经历，强调产品从0到1的经验、用户增长、团队管理等',
    educationHint: '计算机、商业、设计等相关专业背景',
    campusExperienceHint: '突出学生会、社团领导、产品相关项目实践、创业比赛、实习等经历，强调领导力、团队协作和产品思维'
  },
  'content-operation': {
    name: '内容运营', icon: 'fas fa-pen-nib', color: '#10b981',
    defaultTitle: '内容运营专家简历',
    skillSuggestions: '内容策划、用户增长、数据分析、SEO优化、社交媒体管理、文案写作、活动策划、KOL合作',
    workExperienceHint: '突出内容创作、用户互动、增长数据、平台运营等经验',
    educationHint: '新闻传播、中文、市场营销等相关专业',
    campusExperienceHint: '强调校园媒体、公众号运营、内容创作、活动策划、新媒体实践、实习等经历，展示内容创作和运营能力'
  },
  'book-editor': {
    name: '图书编辑与策划', icon: 'fas fa-book-open', color: '#8b5cf6',
    defaultTitle: '图书编辑简历',
    skillSuggestions: '文稿审校、选题策划、出版流程、版权谈判、市场调研、作者维护、装帧设计协调',
    workExperienceHint: '强调编辑出版项目经验、图书策划能力、作者资源等',
    educationHint: '中文、新闻出版、文学等相关专业',
    campusExperienceHint: '突出校园刊物编辑、文学社团、写作比赛、出版社实习、文稿校对、选题策划等经历，展示文字功底和编辑能力'
  },
  'game-designer': {
    name: '游戏策划', icon: 'fas fa-gamepad', color: '#f59e0b',
    defaultTitle: '游戏策划简历',
    skillSuggestions: '游戏系统设计、数值平衡、关卡设计、剧情策划、玩家心理学、项目管理、原型制作',
    workExperienceHint: '突出游戏项目经验、设计思路、玩家反馈处理、团队协作等',
    educationHint: '计算机、游戏设计、艺术设计等相关专业',
    campusExperienceHint: '强调游戏开发社团、游戏设计比赛、独立游戏项目、游戏测试、实习等经历，展示游戏设计和团队协作能力'
  },
  'hr': {
    name: 'HR', icon: 'fas fa-users', color: '#ec4899',
    defaultTitle: '人力资源专家简历',
    skillSuggestions: '人才招聘、组织发展、员工关系、薪酬福利、培训发展、绩效管理、HRIS系统',
    workExperienceHint: '强调招聘成果、员工发展项目、组织文化建设、HR流程优化等',
    educationHint: '人力资源管理、心理学、工商管理等相关专业',
    campusExperienceHint: '突出学生会、社团管理、志愿者组织、校园招聘协助、人力资源实习等经历，展示组织协调和人际沟通能力'
  },
  'news-editor': {
    name: '新闻采编', icon: 'fas fa-newspaper', color: '#ef4444',
    defaultTitle: '新闻采编简历',
    skillSuggestions: '新闻采写、编辑校对、专题策划、媒体关系、舆情分析、摄影摄像、新媒体运营',
    workExperienceHint: '突出新闻报道作品、采访经验、专题策划能力、发稿量等',
    educationHint: '新闻学、传播学、中文等相关专业',
    campusExperienceHint: '强调校园记者、校报编辑、新闻采写实践、媒体实习、摄影比赛等经历，展示新闻敏感度和采编能力'
  },
  'administrative': {
    name: '综合行政事务', icon: 'fas fa-clipboard-list', color: '#6b7280',
    defaultTitle: '行政事务专员简历',
    skillSuggestions: '办公管理、会务组织、档案管理、采购协调、接待服务、公文写作、跨部门沟通',
    workExperienceHint: '强调行政支持经验、流程优化、成本控制、团队协作等',
    educationHint: '行政管理、文秘、工商管理等相关专业',
    campusExperienceHint: '突出学生会办公室工作、社团后勤、活动组织、行政实习等经历，展示协调能力和事务处理能力'
  }
};

/* ---------------- 版式主题 ---------------- */
const resumeThemes = {
  blue:   { name: '经典蓝',   primary: '#2563eb', accent: '#1d4ed8', tag: '#2563eb',  nameColor: '#111827' },
  navy:   { name: '深蓝商务', primary: '#1e3a5f', accent: '#0f2c4c', tag: '#1e3a5f',  nameColor: '#0f2c4c' },
  gray:   { name: '极简灰',   primary: '#4b5563', accent: '#111827', tag: '#4b5563',  nameColor: '#111827' },
  orange: { name: '活力橙',   primary: '#ea580c', accent: '#c2410c', tag: '#ea580c',  nameColor: '#9a3412' },
  green:  { name: '清新绿',   primary: '#059669', accent: '#047857', tag: '#059669',  nameColor: '#065f46' },
  purple: { name: '优雅紫',   primary: '#7c3aed', accent: '#6d28d9', tag: '#7c3aed',  nameColor: '#5b21b6' }
};

/* ---------------- 预置通用符号（系统字体即可渲染，无需图标字体） ---------------- */
/* 全部取 GB2312/CJK 字体覆盖的符号，任何中文系统都不会出现"方框含叉" */
const PRESET_SYMBOLS = ['◆', '●', '▲', '■', '★', '☆', '◎', '※', '→', '›', '·', ''];

/* ---------------- 经典图标库（内联 SVG，不依赖图标字体，随主题着色） ---------------- */
const CLASSIC_ICONS = {
  graduation: { name: '学士帽', svg: '<svg viewBox="0 0 24 24"><path d="M12 3 2 8.2 12 13.4 22 8.2 12 3z"/><path d="M5.5 11v4.6c0 2 2.9 3.6 6.5 3.6s6.5-1.6 6.5-3.6V11L12 13.8 5.5 11z"/><path d="M18.5 8.8v3.4h1.6V8.3l-1.6.5z"/></svg>' },
  briefcase: { name: '公文包', svg: '<svg viewBox="0 0 24 24"><rect x="2.5" y="7" width="19" height="13" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/><path d="M2.5 12h19"/></svg>' },
  phone: { name: '电话', svg: '<svg viewBox="0 0 24 24"><path d="M20 15.5v3a1.5 1.5 0 0 1-1.7 1.5A16 16 0 0 1 4 5.7 1.5 1.5 0 0 1 5.5 4h3c.7 0 1.3.5 1.5 1.2l.6 2.6c.1.6 0 1.2-.4 1.6L9 10.8a12 12 0 0 0 4.2 4.2l1.4-1.2c.4-.4 1-.5 1.6-.4l2.6.6c.7.2 1.2.8 1.2 1.5z"/></svg>' },
  email: { name: '邮件', svg: '<svg viewBox="0 0 24 24"><rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="m3 6.5 9 6.5 9-6.5"/></svg>' },
  'map-pin': { name: '地址', svg: '<svg viewBox="0 0 24 24"><path d="M12 22s-7.5-5.7-7.5-11.5a7.5 7.5 0 0 1 15 0C19.5 16.3 12 22 12 22z"/><circle cx="12" cy="10.5" r="3"/></svg>' },
  user: { name: '人物', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="8" r="4.2"/><path d="M4 21c.9-4.5 4.2-6.7 8-6.7s7.1 2.2 8 6.7z"/></svg>' },
  star: { name: '星标', svg: '<svg viewBox="0 0 24 24"><path d="m12 2.6 2.9 5.9 6.5.9-4.7 4.6 1.1 6.4L12 17.5l-5.8 3 1.1-6.4L2.6 9.4l6.5-.9L12 2.6z"/></svg>' },
  heart: { name: '爱心', svg: '<svg viewBox="0 0 24 24"><path d="M12 21s-8.5-5.2-8.5-11A4.8 4.8 0 0 1 12 6.5 4.8 4.8 0 0 1 20.5 10c0 5.8-8.5 11-8.5 11z"/></svg>' },
  book: { name: '书籍', svg: '<svg viewBox="0 0 24 24"><path d="M12 5.5C10.5 4 8.3 3.5 5 3.5v15c3.3 0 5.5.5 7 2 1.5-1.5 3.7-2 7-2v-15c-3.3 0-5.5.5-7 2z"/><path d="M12 5.5v15"/></svg>' },
  medal: { name: '奖牌', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="14.5" r="6"/><path d="M8.6 9.2 6 2h4l2 5.2L14 2h4l-2.6 7.2"/></svg>' },
  award: { name: '荣誉', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="10" r="6"/><path d="M8.5 14.5 6 22l6-3 6 3-2.5-7.5"/></svg>' },
  target: { name: '目标', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5"/><circle cx="12" cy="12" r="2"/></svg>' },
  chart: { name: '图表', svg: '<svg viewBox="0 0 24 24"><path d="M4 20v-8h4v8H4zM10 20V5h4v15h-4zM16 20v-6h4v6h-4z"/></svg>' },
  bulb: { name: '创意', svg: '<svg viewBox="0 0 24 24"><path d="M9 18h6v-2H9v2zm1 4h4v-2h-4v2zM12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"/></svg>' },
  leaf: { name: '绿叶', svg: '<svg viewBox="0 0 24 24"><path d="M20 4C10.5 4 4 9.2 4 17c0 .8.1 1.5.3 2.2C7.5 17.4 10.6 14.8 13 11.5l-2.3 2.2C14.4 11.6 18.1 7.9 20 4z"/></svg>' },
  globe: { name: '地球', svg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a13.5 13.5 0 0 1 0 18 13.5 13.5 0 0 1 0-18z"/></svg>' },
  shield: { name: '盾牌', svg: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5.3 3.4 9.6 8 11 4.6-1.4 8-5.7 8-11V5l-8-3z"/></svg>' },
  chat: { name: '沟通', svg: '<svg viewBox="0 0 24 24"><path d="M21 12a8.5 8.5 0 0 1-12.6 7.4L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z"/></svg>' },
  link: { name: '链接', svg: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 1 0-5.7-5.7l-1.4 1.4"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 1 0 5.7 5.7l1.4-1.4"/></svg>' },
  pen: { name: '笔', svg: '<svg viewBox="0 0 24 24"><path d="m14.5 4.5 5 5L9 20H4v-5L14.5 4.5z"/><path d="m13 6 5 5"/></svg>' },
  camera: { name: '相机', svg: '<svg viewBox="0 0 24 24"><path d="M4 7h3l2-2h6l2 2h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1z"/><circle cx="12" cy="13" r="3.5"/></svg>' }
};

/** 图标配置：{ type: 'none'|'symbol'|'svg'|'image', value: string } */
function normalizeIcon(cfg) {
  if (!cfg || typeof cfg !== 'object' || !cfg.type) return { type: 'none', value: '' };
  return cfg;
}

/** 图标 → 简历内 HTML（符号/SVG/图片，尺寸不超过标题框） */
function iconHtml(cfg, extraClass) {
  const c = normalizeIcon(cfg);
  if (c.type === 'none' || !c.value) return '';
  const cls = extraClass ? `resume-symbol ${extraClass}` : 'resume-symbol';
  if (c.type === 'symbol') return `<span class="${cls}">${escapeHtml(c.value)}</span> `;
  if (c.type === 'svg') {
    const ic = CLASSIC_ICONS[c.value];
    return ic ? `<span class="${cls}">${ic.svg}</span> ` : '';
  }
  if (c.type === 'image') return `<span class="${cls}"><img src="${escapeHtml(c.value)}" alt=""></span> `;
  return '';
}

/** 图标 → 小预览块（区块管理按钮内） */
function iconChipHtml(cfg) {
  const c = normalizeIcon(cfg);
  if (c.type === 'none') return '<span class="ip-chip ip-chip-none">无</span>';
  if (c.type === 'symbol') return `<span class="ip-chip">${escapeHtml(c.value)}</span>`;
  if (c.type === 'svg') {
    const ic = CLASSIC_ICONS[c.value];
    return ic ? `<span class="ip-chip">${ic.svg}</span>` : '<span class="ip-chip ip-chip-none">无</span>';
  }
  if (c.type === 'image') return `<span class="ip-chip"><img src="${escapeHtml(c.value)}" alt=""></span>`;
  return '<span class="ip-chip ip-chip-none">无</span>';
}

/* ---------------- 区块独立样式（字体/字号/颜色/分割线/图标颜色大小） ---------------- */
const FONT_CHOICES = [
  { name: '默认字体', value: '' },
  { name: '微软雅黑', value: "'Microsoft YaHei','微软雅黑',sans-serif" },
  { name: '宋体', value: "'SimSun','宋体',serif" },
  { name: '黑体', value: "'SimHei','黑体',sans-serif" },
  { name: '楷体', value: "'KaiTi','楷体',serif" },
  { name: '仿宋', value: "'FangSong','仿宋',serif" },
  { name: 'Arial', value: "'Arial',sans-serif" },
  { name: 'Times New Roman', value: "'Times New Roman',serif" }
];

/** 读取区块样式（空对象 = 全部继承全局/模板） */
function getSectionStyle(id) {
  const layout = currentState.layout;
  if (isCustomId(id)) {
    const sec = (currentState.resumeData.customSections || []).find(s => s.id === id);
    return (sec && sec.style) || {};
  }
  return (layout.sectionStyles && layout.sectionStyles[id]) || {};
}

function setSectionStyle(id, style) {
  const st = style && typeof style === 'object' ? style : {};
  if (isCustomId(id)) {
    const sec = (currentState.resumeData.customSections || []).find(s => s.id === id);
    if (sec) sec.style = st;
  } else {
    if (!currentState.layout.sectionStyles) currentState.layout.sectionStyles = {};
    currentState.layout.sectionStyles[id] = st;
  }
}

/** 生成区块内联 CSS 变量（字体/字号/颜色/分割线/图标），空则返回 '' */
function sectionStyleAttr(id) {
  const st = getSectionStyle(id);
  if (!st || !Object.keys(st).length) return '';
  const t = currentState.typography || {};
  const vars = [];
  if (st.font) vars.push(`--resume-font-family:${st.font}`);
  if (st.size && st.size > 0) vars.push(`--resume-font-size-multiplier:${((t.fontSizeMultiplier || 1) * st.size).toFixed(3)}`);
  if (st.titleColor) vars.push(`--sec-title-color:${st.titleColor}`);
  if (st.lineStyle) vars.push(`--sec-line-style:${st.lineStyle}`);
  if (st.lineColor) vars.push(`--sec-line-color:${st.lineColor}`);
  if (st.lineWidth > 0) vars.push(`--sec-line-width:${st.lineWidth}px`);
  if (st.iconColor) vars.push(`--sec-icon-color:${st.iconColor}`);
  if (st.iconScale > 0) vars.push(`--sec-icon-scale:${st.iconScale}`);
  return vars.length ? ` style="${vars.join(';')}"` : '';
}

/** 简洁人物剪影（SVG，不依赖图标字体） */
const USER_SVG = '<svg class="user-placeholder-svg" viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="22" r="14" fill="currentColor"/><path d="M12 58c2-15 10-22 20-22s18 7 20 22z" fill="currentColor"/></svg>';

/* ---------------- 个人信息结构化（第一项=姓名，其余=标签：内容 条目） ---------------- */
function parsePersonalItems(text) {
  const lines = String(text || '').split('\n').map(l => l.trim()).filter(Boolean);
  const items = [];
  lines.forEach((line, i) => {
    const parts = line.split(/[：:]/);
    if (i === 0) {
      items.push({ label: '姓名', value: (parts.length >= 2 && parts[1].trim()) ? parts[1].trim() : line });
    } else {
      items.push({ label: (parts[0] || '').trim(), value: parts.slice(1).join('：').trim() });
    }
  });
  if (!items.length) items.push({ label: '姓名', value: '' });
  return items;
}

/** 条目列表 → 文本（第一行为姓名，其余为 标签：内容） */
function buildPersonalInfo(items) {
  return (items || []).map((it, i) => {
    const label = (it.label || '').trim();
    const value = (it.value || '').trim();
    if (i === 0) return value || '';
    return `${label}：${value}`;
  }).filter(Boolean).join('\n');
}

/** 提交条目编辑：写回 resumeData.personalInfo 并刷新预览 */
function commitPersonalItems() {
  const list = elements.personalItemsList;
  if (!list) return;
  const items = [];
  list.querySelectorAll('.personal-item-row').forEach(row => {
    const isName = row.classList.contains('pi-name');
    const label = isName ? '姓名' : (row.querySelector('.pi-label') ? row.querySelector('.pi-label').value.trim() : '');
    const value = (row.querySelector('.pi-value') ? row.querySelector('.pi-value').value.trim() : '');
    items.push({ label, value });
  });
  if (!items.length) items.push({ label: '姓名', value: '' });
  currentState.resumeData.personalInfo = buildPersonalInfo(items);
  if (elements.personalRawText) elements.personalRawText.value = currentState.resumeData.personalInfo;
  updateResumePreview();
}

function addPersonalItem() {
  const items = parsePersonalItems(currentState.resumeData.personalInfo);
  items.push({ label: '政治面貌', value: '' });
  currentState.resumeData.personalInfo = buildPersonalInfo(items);
  renderPersonalItemsEditor();
  updateResumePreview();
  showNotification('已添加条目，可修改标签（如：政治面貌/籍贯/民族）', 'success');
}

function movePersonalItem(i, dir) {
  const items = parsePersonalItems(currentState.resumeData.personalInfo);
  const target = i + dir;
  if (i <= 0 || target <= 0 || target >= items.length) return;   // 姓名不可移动
  [items[i], items[target]] = [items[target], items[i]];
  currentState.resumeData.personalInfo = buildPersonalInfo(items);
  renderPersonalItemsEditor();
  updateResumePreview();
}

function deletePersonalItem(i) {
  const items = parsePersonalItems(currentState.resumeData.personalInfo);
  if (i <= 0) { showNotification('姓名不可删除', 'warning'); return; }
  items.splice(i, 1);
  currentState.resumeData.personalInfo = buildPersonalInfo(items);
  renderPersonalItemsEditor();
  updateResumePreview();
  showNotification('已删除该条目', 'info');
}

function renderPersonalItemsEditor() {
  const list = elements.personalItemsList;
  if (!list) return;
  const items = parsePersonalItems(currentState.resumeData.personalInfo);
  list.innerHTML = '';
  items.forEach((it, i) => {
    const isName = i === 0;
    const row = document.createElement('div');
    row.className = 'personal-item-row' + (isName ? ' pi-name' : '');
    row.innerHTML = `
      <span class="pi-idx">${i + 1}</span>
      ${isName
        ? '<span class="pi-name-label" title="姓名显示在简历左上角，不出现在联系方式行">姓名</span>'
        : `<input type="text" class="pi-label" data-i="${i}" value="${escapeHtml(it.label)}" placeholder="标签（如：电话）" maxlength="10">`}
      <input type="text" class="pi-value" data-i="${i}" value="${escapeHtml(it.value)}" placeholder="${isName ? '姓名' : '内容'}">
      ${isName ? '' : `
        <span class="edit-actions">
          <button type="button" class="btn-mini pi-up" data-i="${i}" ${i === 1 ? 'disabled' : ''} title="上移">↑</button>
          <button type="button" class="btn-mini pi-down" data-i="${i}" ${i === items.length - 1 ? 'disabled' : ''} title="下移">↓</button>
          <button type="button" class="btn-mini btn-mini-danger pi-del" data-i="${i}" title="删除">删</button>
        </span>`}
    `;
    list.appendChild(row);
  });

  list.querySelectorAll('.pi-label, .pi-value').forEach(inp => {
    inp.addEventListener('input', commitPersonalItems);
  });
  list.querySelectorAll('.pi-up').forEach(btn => {
    btn.addEventListener('click', () => movePersonalItem(parseInt(btn.dataset.i, 10), -1));
  });
  list.querySelectorAll('.pi-down').forEach(btn => {
    btn.addEventListener('click', () => movePersonalItem(parseInt(btn.dataset.i, 10), 1));
  });
  list.querySelectorAll('.pi-del').forEach(btn => {
    btn.addEventListener('click', () => deletePersonalItem(parseInt(btn.dataset.i, 10)));
  });
  if (elements.personalRawText) elements.personalRawText.value = currentState.resumeData.personalInfo;
}

/* ---------------- 当前状态 ---------------- */
const APP_VERSION = '2.6';

function defaultResumeData() {
  return {
    title: '高级产品经理简历',
    personalInfo: '张明\n电话：138-0013-8000\n邮箱：zhangming@example.com\n地址：北京市海淀区',
    personalStatement: '具备5年产品管理经验，擅长从0到1打造产品，通过数据驱动决策和用户体验优化，实现业务增长。',
    workExperience: '高级产品经理 · 某科技公司\n2020年6月 - 至今 · 北京\n• 负责公司核心产品的规划与迭代，带领5人产品团队\n• 通过用户调研和数据分析，优化产品功能，提升用户留存率15%\n• 协调设计、开发、测试团队，确保产品按时高质量交付\n\n产品经理 · 某互联网公司\n2018年3月 - 2020年5月 · 上海\n• 从0到1负责新产品线规划，上线后首年实现营收500万\n• 建立产品数据监控体系，关键指标可视化率达到90%\n• 主导跨部门协作，推动产品技术架构升级',
    education: '清华大学 · 计算机科学与技术\n2014年9月 - 2018年6月 · 硕士\n研究方向：人机交互与用户体验设计',
    skills: '产品规划、用户调研、数据分析、Axure、敏捷开发、团队管理',
    campusExperience: '清华大学学生创新中心 · 项目负责人\n2016年9月 - 2018年6月 · 北京\n• 带领5人团队开发校园社交产品，用户覆盖全校30%学生\n• 通过用户调研和数据分析，优化产品功能，日活提升40%\n• 获得校级创新创业大赛一等奖',
    additionalInfo: '• 专利：一种基于用户行为的产品推荐方法（专利号：CN2020XXXXXXX）\n• 语言能力：英语（专业八级）、日语（N2）\n• 证书：PMP项目管理专业人士认证、NPDP产品经理认证',
    photo: null,
    customSections: [],
    skillCloud: { words: [] }   // 词云逐词配置：{text, x, y(0~1比例), size(px), color, font}
  };
}

/* 标准区块默认配置 */
const STANDARD_SECTION_DEFAULTS = {
  work:      { title: '工作经历', col: 'right', icon: { type: 'svg', value: 'briefcase' } },
  campus:    { title: '在校经历', col: 'right', icon: { type: 'svg', value: 'book' } },
  education: { title: '教育背景', col: 'right', icon: { type: 'svg', value: 'graduation' } },
  skills:    { title: '专业技能', col: 'left',  icon: { type: 'svg', value: 'target' } },
  additional:{ title: '附加信息', col: 'right', icon: { type: 'svg', value: 'star' } }
};

function defaultLayout() {
  const sectionOrder = Object.keys(STANDARD_SECTION_DEFAULTS);
  const sectionTitles = {};
  const sectionCols = {};
  const sectionIcons = {};
  const sectionEnabled = {};
  Object.keys(STANDARD_SECTION_DEFAULTS).forEach(id => {
    sectionTitles[id] = STANDARD_SECTION_DEFAULTS[id].title;
    sectionCols[id] = STANDARD_SECTION_DEFAULTS[id].col;
    sectionIcons[id] = STANDARD_SECTION_DEFAULTS[id].icon;
    sectionEnabled[id] = true;
  });
  return {
    theme: 'blue',
    twoColumn: false,
    skillMode: 'tags',               // 'tags' | 'wordcloud' | 'both'
    sectionOrder,
    sectionTitles,
    sectionCols,
    sectionIcons,
    sectionEnabled,
    sectionStyles: {},               // 区块独立样式：{ <id>: {font,size,titleColor,lineStyle,lineColor,lineWidth,iconColor,iconScale} }
  };
}

let currentState = {
  template: 'product-manager',
  resumeData: defaultResumeData(),
  zoomLevel: 0.45,
  typography: {
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif',
    fontSizeMultiplier: 1,
    lineHeight: 1.2
  },
  layout: defaultLayout(),
  version: APP_VERSION
};

/* 历史快照存储键 */
const HISTORY_KEY = 'resumeBuilderHistoryV2';
const HISTORY_MAX = 60;

/* ---------------- DOM 元素缓存 ---------------- */
const elements = {
  templateCards: document.querySelectorAll('.template-card'),
  resumeTitle: document.getElementById('resume-title'),
  personalInfo: document.getElementById('personal-info'),
  personalRawText: document.getElementById('personal-info'),
  personalItemsList: document.getElementById('personal-items-list'),
  addPersonalItemBtn: document.getElementById('add-personal-item'),
  personalRawToggle: document.getElementById('personal-raw-toggle'),
  personalStatement: document.getElementById('personal-statement'),
  workExperience: document.getElementById('work-experience'),
  campusExperience: document.getElementById('campus-experience'),
  education: document.getElementById('education'),
  skills: document.getElementById('skills'),
  additionalInfo: document.getElementById('additional-info'),
  photoUpload: document.getElementById('photo-upload'),
  photoPreview: document.getElementById('photo-preview'),
  previewBtn: document.getElementById('preview-btn'),
  downloadPdfBtn: document.getElementById('download-pdf-btn'),
  downloadPngBtn: document.getElementById('download-png-btn'),
  uploadResumeBtn: document.getElementById('upload-resume-btn'),
  resumeUpload: document.getElementById('resume-upload'),
  resetBtn: document.getElementById('reset-btn'),
  loadExampleBtn: document.getElementById('load-example-btn'),
  zoomInBtn: document.getElementById('zoom-in'),
  zoomOutBtn: document.getElementById('zoom-out'),
  fullscreenBtn: document.getElementById('fullscreen'),
  previewModal: document.getElementById('preview-modal'),
  closeModal: document.querySelector('.close-modal'),
  modalPreview: document.getElementById('modal-preview'),
  resumeContent: document.getElementById('resume-content'),
  customSectionsList: document.getElementById('custom-sections-list'),
  addCustomSectionBtn: document.getElementById('add-custom-section'),
  saveButton: document.getElementById('save-button'),
  loadButton: document.getElementById('load-button'),
  loadInput: document.getElementById('load-input'),
  fontFamilySelect: document.getElementById('font-family-select'),
  fontSizeSelect: document.getElementById('font-size-select'),
  lineHeightSelect: document.getElementById('line-height-select'),
  resetTypographyBtn: document.getElementById('reset-typography'),
  fontSizeHint: document.getElementById('font-size-hint'),
  themeSelect: document.getElementById('theme-select'),
  twoColumnCheck: document.getElementById('two-column-check'),
  skillModeSelect: document.getElementById('skill-mode-select'),
  cloudEditBtn: document.getElementById('cloud-edit-btn'),
  cloudEditorModal: document.getElementById('cloud-editor-modal'),
  cloudEditorList: document.getElementById('cloud-editor-list'),
  closeCloudEditor: document.getElementById('close-cloud-editor'),
  addCloudWordBtn: document.getElementById('add-cloud-word-btn'),
  cloudWordInput: document.getElementById('cloud-word-input'),
  resetCloudLayoutBtn: document.getElementById('reset-cloud-layout-btn'),
  sectionManagerBtn: document.getElementById('section-manager-btn'),
  sectionManagerModal: document.getElementById('section-manager-modal'),
  sectionManagerList: document.getElementById('section-manager-list'),
  closeSectionManager: document.getElementById('close-section-manager'),
  historyBtn: document.getElementById('history-btn'),
  historyModal: document.getElementById('history-modal'),
  historyList: document.getElementById('history-list'),
  closeHistory: document.getElementById('close-history'),
  exportHistoryBtn: document.getElementById('export-history-btn'),
  importHistoryBtn: document.getElementById('import-history-btn'),
  importHistoryInput: document.getElementById('import-history-input'),
  clearHistoryBtn: document.getElementById('clear-history-btn'),
  exportJsonBtn: document.getElementById('export-json-btn'),
  importJsonBtn: document.getElementById('import-json-btn'),
  importJsonInput: document.getElementById('import-json-input'),
  includePhotoCheck: document.getElementById('include-photo-check')
};

/* ---------------- 初始化 ---------------- */
let appInitialized = false;

function initApp() {
  if (appInitialized) return;   // 防止 DOMContentLoaded 重复触发导致监听重复绑定
  appInitialized = true;
  migrateSavedData();
  updateTemplateUI();
  updateFormFields();
  initTypographyControls();
  initLayoutControls();
  updateSectionManagerUI();
  updateResumePreview();
  setupEventListeners();
  initLocalStorageAutoSave();
  renderHistoryList();
}

/* 迁移旧数据到 v2.1（补 layout 新字段 + 自定义区块进入排序） */
function migrateSavedData() {
  const saved = localStorage.getItem('resumeBuilderData');
  if (saved) {
    try {
      const d = JSON.parse(saved);
      if (d && (!d.layout || !d.version || d.version !== APP_VERSION)) {
        normalizeLayout(d);
        d.version = APP_VERSION;
        localStorage.setItem('resumeBuilderData', JSON.stringify(d));
      }
    } catch (e) { /* ignore */ }
  }
}

/** 旧版符号值 → 新图标配置 */
function migrateIcon(oldVal, def) {
  if (oldVal && typeof oldVal === 'object' && oldVal.type) return oldVal;   // 已是新格式
  if (typeof oldVal === 'string') return oldVal ? { type: 'symbol', value: oldVal } : { type: 'none', value: '' };
  return def;
}

/** 规范化 layout：补齐 sectionIcons/sectionStyles 默认值，并把自定义区块 id 并入 sectionOrder */
function normalizeLayout(d) {
  d.layout = Object.assign(defaultLayout(), d.layout || {});
  const layout = d.layout;
  if (!layout.sectionCols) layout.sectionCols = {};
  if (!layout.sectionIcons) layout.sectionIcons = {};
  if (!layout.sectionStyles) layout.sectionStyles = {};
  delete layout.contactIcons;   // v2.4 联系方式图标已移除
  const oldSymbols = layout.sectionSymbols;   // v2.2 旧字段（优先迁移）
  Object.keys(STANDARD_SECTION_DEFAULTS).forEach(id => {
    if (!(id in layout.sectionCols)) layout.sectionCols[id] = STANDARD_SECTION_DEFAULTS[id].col;
    if (oldSymbols && oldSymbols[id] !== undefined) {
      layout.sectionIcons[id] = migrateIcon(oldSymbols[id], STANDARD_SECTION_DEFAULTS[id].icon);
    } else if (!(id in layout.sectionIcons)) {
      layout.sectionIcons[id] = STANDARD_SECTION_DEFAULTS[id].icon;
    }
    if (!(id in layout.sectionEnabled)) layout.sectionEnabled[id] = true;
  });
  delete layout.sectionSymbols;
  if (!Array.isArray(layout.sectionOrder) || !layout.sectionOrder.length) {
    layout.sectionOrder = Object.keys(STANDARD_SECTION_DEFAULTS);
  }
  // 自定义区块进入排序
  const customIds = (d.resumeData && d.resumeData.customSections || []).map(s => s.id);
  customIds.forEach(id => {
    if (!layout.sectionOrder.includes(id)) layout.sectionOrder.push(id);
  });
  // 旧版自定义区块补齐新字段；旧 FA 图标类名/符号迁移为图标配置
  (d.resumeData && d.resumeData.customSections || []).forEach(s => {
    if (!s.layout) s.layout = 'bullets';
    if (!s.col) s.col = 'right';
    if (!s.style || typeof s.style !== 'object') s.style = {};
    const oldIcon = s.icon || s.symbol;
    let migrated = null;
    if (oldIcon && typeof oldIcon === 'object' && oldIcon.type) migrated = oldIcon;
    else if (typeof oldIcon === 'string') {
      if (/fa-/.test(String(oldIcon))) migrated = { type: 'svg', value: 'star' };
      else migrated = oldIcon ? { type: 'symbol', value: oldIcon } : { type: 'none', value: '' };
    }
    s.icon = migrated || { type: 'svg', value: 'star' };
    delete s.symbol;
  });
}

/* ---------------- 排版控件 ---------------- */
function initTypographyControls() {
  if (elements.fontFamilySelect) elements.fontFamilySelect.value = currentState.typography.fontFamily;
  if (elements.fontSizeSelect) {
    const m = currentState.typography.fontSizeMultiplier;
    elements.fontSizeSelect.value = m <= 0.9 ? 'small' : m <= 1.1 ? 'medium' : m <= 1.3 ? 'large' : 'x-large';
    updateFontSizeHint();
  }
  if (elements.lineHeightSelect) elements.lineHeightSelect.value = String(currentState.typography.lineHeight);
  applyTypographyStyles();
}

function initLayoutControls() {
  if (elements.themeSelect) elements.themeSelect.value = currentState.layout.theme;
  if (elements.twoColumnCheck) elements.twoColumnCheck.checked = !!currentState.layout.twoColumn;
  if (elements.skillModeSelect) elements.skillModeSelect.value = currentState.layout.skillMode;
}

function updateFontSizeHint() {
  if (!elements.fontSizeHint) return;
  const hints = {
    small: '较小大小（约10-12px正文）', medium: '标准大小（约12-14px正文）',
    large: '较大大小（约14-16px正文）', 'x-large': '特大大小（约16-18px正文）'
  };
  elements.fontSizeHint.textContent = hints[elements.fontSizeSelect.value] || '';
}

function applyTypographyStyles() {
  const t = currentState.typography;
  const r = document.documentElement.style;
  r.setProperty('--resume-font-family', t.fontFamily);
  r.setProperty('--resume-font-size-multiplier', t.fontSizeMultiplier);
  r.setProperty('--resume-line-height', t.lineHeight);
}

function resetTypography() {
  if (confirm('确定要重置排版设置（字体、字号、行距）为默认值吗？')) {
    currentState.typography = { fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", "Microsoft YaHei", sans-serif', fontSizeMultiplier: 1, lineHeight: 1.2 };
    initTypographyControls();
    updateResumePreview();
    showNotification('排版设置已重置为默认值', 'success');
  }
}

/* ---------------- 模板/表单 ---------------- */
function updateTemplateUI() {
  elements.templateCards.forEach(card => {
    card.classList.toggle('active', card.dataset.template === currentState.template);
  });
}

function updateFormFields() {
  const tpl = resumeTemplates[currentState.template];
  const d = currentState.resumeData;
  elements.resumeTitle.value = d.title;
  elements.personalInfo.value = d.personalInfo;
  elements.personalStatement.value = d.personalStatement;
  elements.workExperience.value = d.workExperience;
  elements.education.value = d.education;
  elements.campusExperience.value = d.campusExperience;
  elements.skills.value = d.skills;
  elements.additionalInfo.value = d.additionalInfo;
  updatePhotoPreview(d.photo);
  elements.workExperience.placeholder = tpl.workExperienceHint;
  elements.campusExperience.placeholder = tpl.campusExperienceHint;
  elements.education.placeholder = tpl.educationHint;
  elements.skills.placeholder = tpl.skillSuggestions;
  renderPersonalItemsEditor();
  updateCustomSectionsUI();
}

/* ---------------- 轻量 Markdown 解析 ---------------- */
function escapeHtml(str) {
  return String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

/* 内联加粗 **text** → <strong>；先转义再替换 */
function inlineMd(text) {
  let html = escapeHtml(text);
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return html;
}

/* 多行内容 → 项目符号列表（- 或 • 开头行成 li，其余成独立段落/加粗行） */
function linesToHtml(lines) {
  let out = '';
  lines.forEach(line => {
    const t = line.trim();
    if (!t) return;
    if (/^[-•·]/.test(t)) {
      out += `<li>${inlineMd(t.replace(/^[-•·]\s*/, ''))}</li>`;
    } else if (/^##\s+/.test(t)) {
      out += `<p class="resume-line-subhead">${inlineMd(t.replace(/^##\s+/, ''))}</p>`;
    } else {
      out += `<p>${inlineMd(t)}</p>`;
    }
  });
  return out;
}

/* ---------------- 技能词云（确定性 canvas 渲染） ---------------- */
function skillTokens(text) {
  return text.split(/[、，,;；\n]+/).map(s => s.trim()).filter(s => s);
}

function tokenWeight(tok) {
  const len = [...tok].length;
  if (len <= 2) return 1;
  if (len <= 4) return 2;
  if (len <= 6) return 3;
  if (len <= 8) return 4;
  return 5;
}

/* ---------------- 词云：逐词可编辑（位置/字号/颜色/字体） ---------------- */

/** 确定性字符串散列（用于有机抖动，保证同一内容布局稳定） */
function hashStr(s) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return Math.abs(h);
}

function getSkillCloud() {
  const d = currentState.resumeData;
  if (!d.skillCloud || !Array.isArray(d.skillCloud.words)) d.skillCloud = { words: [] };
  return d.skillCloud;
}

/** 技能文本 → 词云词表（保留已手动设置的 位置/字号/颜色/字体） */
function syncSkillCloudFromText(text) {
  const cloud = getSkillCloud();
  const tokens = skillTokens(text);
  const byText = {};
  cloud.words.forEach(w => { if (w && w.text) byText[w.text] = w; });
  cloud.words = tokens.map(tok => {
    const ex = byText[tok];
    if (ex) return ex;
    return { text: tok, x: null, y: null, size: 0, color: '', font: '' };
  });
  return cloud.words;
}

function cloudWordSize(word, sizeScale) {
  const base = word.size > 0 ? word.size : (10 + tokenWeight(word.text) * 2.4);
  return Math.max(9, Math.round(base * (sizeScale || 1) * 10) / 10);
}
function cloudWordColor(word, palette, idx) {
  return word.color || palette[(idx + tokenWeight(word.text)) % palette.length];
}
function cloudWordFont(word, baseFont) {
  return word.font || baseFont;
}
function cloudPalette(theme) {
  return [theme.tag, shade(theme.tag, 34), shade(theme.tag, 64), shade(theme.tag, 96), '#6b7280'];
}

/** 词云渲染：内嵌透明背景 + 云状有机排布 + 逐词配置；记录命中区供拖拽/编辑 */
let cloudHitMap = [];

function renderWordCloud(canvas, words, theme, opts = {}) {
  const W = canvas.width, H = canvas.height;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, W, H);
  cloudHitMap = [];
  if (!words || !words.length) {
    ctx.fillStyle = '#9ca3af';
    ctx.font = '14px "Microsoft YaHei", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('请填写专业技能', W / 2, H / 2);
    return;
  }

  const sizeScale = opts.sizeScale || 1;
  const baseFont = opts.baseFont || '"Microsoft YaHei","SimHei",sans-serif';
  const palette = cloudPalette(theme);

  const cell = 6;
  const grid = new Map();
  const key = (gx, gy) => gx + ',' + gy;
  const collides = (x, y, w, h) => {
    for (let gx = Math.floor(x / cell); gx <= Math.floor((x + w) / cell); gx++)
      for (let gy = Math.floor(y / cell); gy <= Math.floor((y + h) / cell); gy++)
        if (grid.has(key(gx, gy))) return true;
    return false;
  };
  const occupy = (x, y, w, h) => {
    for (let gx = Math.floor(x / cell); gx <= Math.floor((x + w) / cell); gx++)
      for (let gy = Math.floor(y / cell); gy <= Math.floor((y + h) / cell); gy++)
        grid.set(key(gx, gy), true);
  };

  const metas = words.map((word, idx) => {
    const fs = cloudWordSize(word, sizeScale);
    const font = cloudWordFont(word, baseFont);
    ctx.font = `600 ${fs}px ${font}`;
    return {
      word, idx, fs, font, color: cloudWordColor(word, palette, idx),
      tw: ctx.measureText(word.text).width + 12, th: fs + 8
    };
  });

  // 手动词先占位
  const manual = metas.filter(m => m.word.x != null && m.word.y != null);
  manual.forEach(m => occupy(m.word.x * W - 2, m.word.y * H - 2, m.tw + 4, m.th + 4));

  // 自动词：按字号降序，螺旋 + 有机抖动（云状）
  const auto = metas.filter(m => m.word.x == null || m.word.y == null)
    .sort((a, b) => b.fs - a.fs);
  const cx = W / 2, cy = H / 2;
  auto.forEach(m => {
    const hsh = hashStr(m.word.text);
    let ok = false;
    for (let i = 0; i < 5000 && !ok; i++) {
      const ang = i * 0.31 + (hsh % 7) * 0.13;
      const rad = 2.5 * ang + (hsh % 13);
      const x = cx + Math.cos(ang) * rad - m.tw / 2 + ((hsh % 5) - 2);
      const y = cy + Math.sin(ang) * rad - m.th / 2 + (((hsh >> 3) % 5) - 2);
      if (x < 4 || y < 4 || x + m.tw > W - 4 || y + m.th > H - 4) continue;
      if (!collides(x, y, m.tw, m.th)) { occupy(x, y, m.tw, m.th); m.px = x; m.py = y; ok = true; }
    }
    if (!ok) {
      for (let y = 6; y < H - m.th && !ok; y += m.th) {
        for (let x = 6; x + m.tw < W - 6 && !ok; x += 8) {
          if (!collides(x, y, m.tw, m.th)) { occupy(x, y, m.tw, m.th); m.px = x; m.py = y; ok = true; }
        }
      }
      if (!ok) { m.px = 6; m.py = 6; }
    }
  });

  // 绘制
  metas.forEach(m => {
    let x, y;
    if (m.word.x != null && m.word.y != null) { x = m.word.x * W; y = m.word.y * H; }
    else { x = m.px; y = m.py; }
    ctx.fillStyle = m.color;
    ctx.font = `600 ${m.fs}px ${m.font}`;
    ctx.textAlign = 'left';
    ctx.fillText(m.word.text, x + 6, y + m.fs + 1);
    cloudHitMap.push({ text: m.word.text, x, y, w: m.tw, h: m.th, fs: m.fs });
  });
}

function cloudHitTest(x, y) {
  for (const r of cloudHitMap) {
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
  }
  return null;
}

/** 画布坐标换算（考虑预览缩放） */
function canvasPoint(canvas, clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const sx = canvas.width / (rect.width || 1);
  const sy = canvas.height / (rect.height || 1);
  return { x: (clientX - rect.left) * sx, y: (clientY - rect.top) * sy };
}

/** 词云交互：拖动单个词调整位置（内嵌于页面，无需弹窗） */
function attachCloudInteractions(canvas, words) {
  if (!canvas || canvas.dataset.cloudBound) return;
  canvas.dataset.cloudBound = '1';
  canvas.classList.add('cloud-grab');

  let dragWord = null, moved = false;

  canvas.addEventListener('pointerdown', e => {
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    const hit = cloudHitTest(p.x, p.y);
    dragWord = hit ? (words.find(w => w.text === hit.text) || null) : null;
    moved = false;
    if (dragWord && canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
    }
  });

  canvas.addEventListener('pointermove', e => {
    if (!dragWord) return;
    moved = true;
    const p = canvasPoint(canvas, e.clientX, e.clientY);
    dragWord.x = Math.max(0, Math.min(1, p.x / canvas.width));
    dragWord.y = Math.max(0, Math.min(1, p.y / canvas.height));
    // 拖拽中轻量重绘：仅移动当前词，其余保持原布局
    const hit = cloudHitMap.find(r => r.text === dragWord.text);
    if (hit) {
      const ctx = canvas.getContext('2d');
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      const theme = resumeThemes[currentState.layout.theme] || resumeThemes.blue;
      const palette = cloudPalette(theme);
      const secStyle = getSectionStyle('skills');
      const baseFont = secStyle.font || currentState.typography.fontFamily || '"Microsoft YaHei","SimHei",sans-serif';
      const sizeScale = (currentState.typography.fontSizeMultiplier || 1) * ((secStyle && secStyle.size) || 1);
      words.forEach(w => {
        const r2 = cloudHitMap.find(rr => rr.text === w.text);
        if (!r2) return;
        let x = r2.x, y = r2.y;
        if (w === dragWord) { x = p.x - r2.w / 2; y = p.y - r2.h / 2; }
        const fs = r2.fs;
        ctx.fillStyle = cloudWordColor(w, palette, words.indexOf(w));
        ctx.font = `600 ${fs}px ${cloudWordFont(w, baseFont)}`;
        ctx.fillText(w.text, x + 6, y + fs + 1);
        if (w === dragWord) { r2.x = x; r2.y = y; }
      });
      updateZoom();
    }
  });

  const endDrag = () => {
    if (dragWord && !moved) {
      showNotification('拖动词块调整位置；更多选项见「编辑词云」面板', 'info');
    }
    if (dragWord && moved) {
      // 拖拽结束：重新布局收尾（自动词围绕新位置重排）
      const theme = resumeThemes[currentState.layout.theme] || resumeThemes.blue;
      const secStyle = getSectionStyle('skills');
      const baseFont = secStyle.font || currentState.typography.fontFamily || '"Microsoft YaHei","SimHei",sans-serif';
      const sizeScale = (currentState.typography.fontSizeMultiplier || 1) * ((secStyle && secStyle.size) || 1);
      renderWordCloud(canvas, words, theme, { baseFont, sizeScale });
    }
    dragWord = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', () => { dragWord = null; });
}

/** 提交词云面板编辑 */
function commitCloudWords() {
  const list = elements.cloudEditorList;
  if (!list) return;
  const cloud = getSkillCloud();
  const words = [];
  list.querySelectorAll('.cw-row').forEach(row => {
    const text = (row.querySelector('.cw-text') ? row.querySelector('.cw-text').textContent : '').trim();
    if (!text) return;
    const sizeSel = row.querySelector('.cw-size');
    const colorInp = row.querySelector('.cw-color');
    const fontSel = row.querySelector('.cw-font');
    const xInp = row.querySelector('.cw-x');
    const yInp = row.querySelector('.cw-y');
    const xv = parseFloat(xInp.value), yv = parseFloat(yInp.value);
    words.push({
      text,
      x: (xInp.value !== '' && !isNaN(xv)) ? Math.max(0, Math.min(100, xv)) / 100 : null,
      y: (yInp.value !== '' && !isNaN(yv)) ? Math.max(0, Math.min(100, yv)) / 100 : null,
      size: parseInt(sizeSel.value, 10) || 0,
      color: colorInp.dataset.set ? colorInp.value : '',
      font: fontSel.value || ''
    });
  });
  cloud.words = words;
  updateResumePreview();
}

function renderCloudEditor() {
  const list = elements.cloudEditorList;
  if (!list) return;
  const words = getSkillCloud().words;
  list.innerHTML = '';
  const fontOpts = FONT_CHOICES.map(f => `<option value="${f.value}">${f.name}</option>`).join('');
  const sizeOpts = [
    '<option value="0">自动</option>',
    '<option value="12">小</option>',
    '<option value="16">中</option>',
    '<option value="20">大</option>',
    '<option value="24">特大</option>'
  ].join('');
  words.forEach(w => {
    const theme = resumeThemes[currentState.layout.theme] || resumeThemes.blue;
    const row = document.createElement('div');
    row.className = 'cw-row';
    row.innerHTML = `
      <span class="cw-text" title="${escapeHtml(w.text)}">${escapeHtml(w.text)}</span>
      <select class="cw-size" title="字号">${sizeOpts.replace(`value="${w.size || 0}"`, `value="${w.size || 0}" selected`)}</select>
      <input type="color" class="cw-color" value="${w.color || theme.tag}" ${w.color ? 'data-set="1"' : ''} title="颜色">
      <button type="button" class="btn-mini cw-color-default" title="恢复默认颜色">默认</button>
      <select class="cw-font" title="字体">${fontOpts.replace('value=""', 'value="" ' + (!w.font ? 'selected' : ''))}${w.font ? fontOpts.replace(new RegExp('value="' + w.font.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '"'), 'value="' + w.font + '" selected') : ''}</select>
      <input type="number" class="cw-x" min="0" max="100" placeholder="x%" title="水平位置（留空=自动云状）" value="${w.x != null ? Math.round(w.x * 100) : ''}">
      <input type="number" class="cw-y" min="0" max="100" placeholder="y%" title="垂直位置（留空=自动云状）" value="${w.y != null ? Math.round(w.y * 100) : ''}">
      <button type="button" class="btn-mini cw-auto" title="恢复自动位置">自动位</button>
      <button type="button" class="btn-mini btn-mini-danger cw-del" title="删除该词">删</button>`;
    list.appendChild(row);
  });
  list.querySelectorAll('.cw-size, .cw-color, .cw-font, .cw-x, .cw-y').forEach(el => {
    el.addEventListener('input', () => {
      if (el.classList.contains('cw-color')) el.dataset.set = '1';
      commitCloudWords();
    });
    el.addEventListener('change', () => {
      if (el.classList.contains('cw-color')) el.dataset.set = '1';
      commitCloudWords();
    });
  });
  list.querySelectorAll('.cw-color-default').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cw-row');
      row.querySelector('.cw-color').dataset.set = '';
      commitCloudWords();
      renderCloudEditor();
    });
  });
  list.querySelectorAll('.cw-auto').forEach(btn => {
    btn.addEventListener('click', () => {
      const row = btn.closest('.cw-row');
      row.querySelector('.cw-x').value = '';
      row.querySelector('.cw-y').value = '';
      commitCloudWords();
    });
  });
  list.querySelectorAll('.cw-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const text = btn.closest('.cw-row').querySelector('.cw-text').textContent.trim();
      if (confirm(`从词云与技能文本中删除「${text}」？`)) {
        removeCloudWord(text);
        renderCloudEditor();
      }
    });
  });
}

function removeCloudWord(text) {
  const cloud = getSkillCloud();
  cloud.words = cloud.words.filter(w => w.text !== text);
  // 同步从技能文本移除，保证标签/词云一致
  const tokens = skillTokens(currentState.resumeData.skills).filter(t => t !== text);
  currentState.resumeData.skills = tokens.join('、');
  updateResumePreview();
  showNotification(`已删除「${text}」`, 'info');
}

function addCloudWord(text) {
  const v = (text || '').trim();
  if (!v) return;
  const tokens = skillTokens(currentState.resumeData.skills);
  if (!tokens.includes(v)) {
    tokens.push(v);
    currentState.resumeData.skills = tokens.join('、');
  }
  syncSkillCloudFromText(currentState.resumeData.skills);
  updateResumePreview();
  showNotification(`已添加「${v}」`, 'success');
}

function resetCloudLayout() {
  const cloud = getSkillCloud();
  cloud.words.forEach(w => { w.x = null; w.y = null; });
  updateResumePreview();
  showNotification('词云已恢复自动云状排布', 'success');
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, (n >> 16) + amt));
  const g = Math.min(255, Math.max(0, ((n >> 8) & 0xff) + amt));
  const b = Math.min(255, Math.max(0, (n & 0xff) + amt));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

/* ---------------- 简历预览构建 ---------------- */
function updateResumePreview() {
  const tpl = resumeTemplates[currentState.template];
  const data = currentState.resumeData;
  const layout = currentState.layout;
  const theme = resumeThemes[layout.theme] || resumeThemes.blue;

  // 主题 CSS 变量
  const paper = elements.resumeContent;
  paper.style.setProperty('--theme-primary', theme.primary);
  paper.style.setProperty('--theme-accent', theme.accent);
  paper.style.setProperty('--theme-tag', theme.tag);
  paper.style.setProperty('--theme-name', theme.nameColor);

  // 个人信息 → 结构化条目（第一项=姓名，仅左上角显示；其余为联系方式）
  const personalItems = parsePersonalItems(data.personalInfo);
  const contactHtml = buildContactHtml(personalItems);

  // 区块渲染函数
  const sectionRenderers = {
    work: () => renderWorkSection(data.workExperience),
    campus: () => renderBulletBlocks(data.campusExperience, '在校经历'),
    education: () => renderEducation(data.education),
    skills: () => renderSkills(data.skills),
    additional: () => renderAdditional(data.additionalInfo)
  };

  const headerHtml = `
    <div class="resume-header">
      <div class="resume-header-info">
        <h1 class="resume-name">${escapeHtml((personalItems[0] && personalItems[0].value) || '姓名')}</h1>
        <h2 class="resume-title">${escapeHtml(data.title)}</h2>
        ${data.personalStatement ? `<p class="personal-statement">${inlineMd(data.personalStatement)}</p>` : ''}
        <div class="contact-info">
          ${contactHtml || '<span>请填写联系方式</span>'}
        </div>
      </div>
      <div class="resume-header-photo">
        ${data.photo ? `<img src="${data.photo}" class="resume-photo-img" alt="个人照片">` : `<div class="photo-placeholder-icon">${USER_SVG}</div>`}
      </div>
    </div>`;

  // 按顺序渲染启用的区块（标准 + 自定义统一由 sectionOrder 控制）
  const sectionsHtml = [];
  layout.sectionOrder.forEach(id => {
    if (layout.sectionEnabled[id] === false) return;
    const html = id.indexOf('custom-') === 0
      ? renderCustomSection((data.customSections || []).find(s => s.id === id))
      : (sectionRenderers[id] ? sectionRenderers[id]() : '');
    if (html) sectionsHtml.push(html);
  });

  let bodyHtml;
  if (layout.twoColumn) {
    const left = [];
    const right = [];
    layout.sectionOrder.forEach(id => {
      if (layout.sectionEnabled[id] === false) return;
      const html = id.indexOf('custom-') === 0
        ? renderCustomSection((data.customSections || []).find(s => s.id === id))
        : (sectionRenderers[id] ? sectionRenderers[id]() : '');
      if (!html) return;
      const col = layout.sectionCols && layout.sectionCols[id] ? layout.sectionCols[id] : 'right';
      (col === 'left' ? left : right).push(html);
    });
    bodyHtml = `
      <div class="resume-columns">
        <div class="resume-col resume-col-left">${left.join('')}</div>
        <div class="resume-col resume-col-right">${right.join('')}</div>
      </div>`;
  } else {
    bodyHtml = sectionsHtml.join('');
  }

  paper.innerHTML = headerHtml + bodyHtml;

  // 词云渲染（wordcloud / both 模式；内嵌于页面技能区块，不弹窗）
  if (layout.skillMode === 'wordcloud' || layout.skillMode === 'both') {
    requestAnimationFrame(() => {
      const canvas = paper.querySelector('.skill-wordcloud-canvas');
      if (canvas) {
        const container = canvas.parentElement;
        // 按未缩放的内容宽度设置位图尺寸（PDF 导出时 scale=1 依然清晰）
        const scale = currentState.zoomLevel || 1;
        const w = Math.max(Math.round((container.clientWidth || 300 * scale) / scale), 260);
        const h = Math.max(170, Math.min(300, Math.round(w * 0.45)));
        canvas.width = w;
        canvas.height = h;
        canvas.style.width = '100%';
        canvas.style.height = 'auto';
        // 词表与技能文本同步（保留逐词手动设置）
        const words = syncSkillCloudFromText(data.skills);
        const secStyle = getSectionStyle('skills');
        const baseFont = (secStyle && secStyle.font) || currentState.typography.fontFamily || '"Microsoft YaHei","SimHei",sans-serif';
        const sizeScale = (currentState.typography.fontSizeMultiplier || 1) * ((secStyle && secStyle.size) || 1);
        renderWordCloud(canvas, words, theme, { baseFont, sizeScale });
        attachCloudInteractions(canvas, words);
      }
    });
  }

  updateZoom();
}

function extractName(personalInfo) {
  const first = (personalInfo || '').split('\n')[0] || '';
  const parts = first.split(/[：:]/);
  if (parts.length >= 2 && parts[1].trim()) return parts[1].trim();
  return first.trim() || '姓名';
}

/** 联系方式行：只渲染姓名之后的条目（姓名仅左上角显示），条目前不带图标，纯文本 标签：内容 */
function buildContactHtml(items) {
  let html = '';
  (items || []).slice(1).forEach(it => {
    const label = (it.label || '').trim();
    const value = (it.value || '').trim();
    if (!label && !value) return;
    html += `<span>${inlineMd(label ? `${label}：${value}` : value)}</span>`;
  });
  return html;
}

function getSectionIcon(id) {
  const layout = currentState.layout;
  if (layout.sectionIcons && layout.sectionIcons[id]) return layout.sectionIcons[id];
  if (STANDARD_SECTION_DEFAULTS[id]) return STANDARD_SECTION_DEFAULTS[id].icon;
  return { type: 'none', value: '' };
}

function sectionHead(id, title) {
  return `<h3>${iconHtml(getSectionIcon(id))}${escapeHtml(title)}</h3>`;
}

function renderWorkSection(text) {
  const blocks = (text || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  if (!blocks.length) return '';
  const layout = currentState.layout;
  const title = layout.sectionTitles.work || '工作经历';
  let items = '';
  blocks.forEach(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const titleLine = lines[0];
    const metaLine = lines[1] || '';
    const rest = lines.slice(2);
    items += `
      <div class="resume-item">
        <h4>${inlineMd(titleLine)}</h4>
        ${metaLine ? `<div class="item-meta">${escapeHtml(metaLine)}</div>` : ''}
        ${rest.length ? `<ul>${linesToHtml(rest)}</ul>` : ''}
      </div>`;
  });
  if (!items) return '';
  return `<div class="resume-section"${sectionStyleAttr('work')}>${sectionHead('work', title)}${items}</div>`;
}

function renderBulletBlocks(text, fallbackTitle) {
  const blocks = (text || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  if (!blocks.length) return '';
  const layout = currentState.layout;
  const title = layout.sectionTitles.campus || fallbackTitle;
  let items = '';
  blocks.forEach(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const titleLine = lines[0];
    const metaLine = lines[1] || '';
    const rest = lines.slice(2);
    items += `
      <div class="resume-item">
        <h4>${inlineMd(titleLine)}</h4>
        ${metaLine ? `<div class="item-meta">${escapeHtml(metaLine)}</div>` : ''}
        ${rest.length ? `<ul>${linesToHtml(rest)}</ul>` : ''}
      </div>`;
  });
  return `<div class="resume-section"${sectionStyleAttr('campus')}>${sectionHead('campus', title)}${items}</div>`;
}

function renderEducation(text) {
  const blocks = (text || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
  if (!blocks.length) return '';
  const layout = currentState.layout;
  const title = layout.sectionTitles.education || '教育背景';
  let items = '';
  blocks.forEach(block => {
    const lines = block.split('\n').map(l => l.trim()).filter(Boolean);
    if (!lines.length) return;
    const school = lines[0];
    const meta = lines[1] || '';
    const details = lines.slice(2);
    items += `
      <div class="resume-item">
        <h4>${inlineMd(school)}</h4>
        ${meta ? `<div class="item-meta">${escapeHtml(meta)}</div>` : ''}
        ${details.length ? `<div class="edu-details">${linesToHtml(details)}</div>` : ''}
      </div>`;
  });
  if (!items) return '';
  return `<div class="resume-section"${sectionStyleAttr('education')}>${sectionHead('education', title)}${items}</div>`;
}

function renderSkills(text) {
  const tokens = skillTokens(text);
  if (!tokens.length) return '';
  const layout = currentState.layout;
  const title = layout.sectionTitles.skills || '专业技能';
  const mode = layout.skillMode || 'tags';

  const tagsHtml = `<div class="skills-list">${tokens.map(s => `<span class="skill-tag">${escapeHtml(s)}</span>`).join('')}</div>`;
  const cloudHtml = `<div class="skill-wordcloud-wrap"><canvas class="skill-wordcloud-canvas"></canvas></div>`;

  let inner;
  if (mode === 'tags') inner = tagsHtml;
  else if (mode === 'wordcloud') inner = cloudHtml;
  else inner = tagsHtml + '<div class="skill-both-divider"></div>' + cloudHtml; // 标签 + 词云同时

  return `<div class="resume-section"${sectionStyleAttr('skills')}>${sectionHead('skills', title)}${inner}</div>`;
}

function renderAdditional(text) {
  const lines = (text || '').split('\n').map(l => l.trim()).filter(Boolean);
  if (!lines.length) return '';
  const layout = currentState.layout;
  const title = layout.sectionTitles.additional || '附加信息';
  const list = lines.map(l => `<li>${inlineMd(l.replace(/^[-•·]\s*/, ''))}</li>`).join('');
  return `<div class="resume-section"${sectionStyleAttr('additional')}>${sectionHead('additional', title)}<ul>${list}</ul></div>`;
}

/* 自定义区块渲染：按 layout 类型划分页面（列表/时间线/网格/纯文本） */
function renderCustomSection(section) {
  if (!section) return '';
  const title = section.title || '自定义区块';
  const iconCfg = normalizeIcon(section.icon || { type: 'none', value: '' });
  const layoutType = section.layout || 'bullets';
  const lines = (section.content || '').split('\n').map(l => l.trim()).filter(Boolean);
  const head = `<h3>${iconHtml(iconCfg)}${escapeHtml(title)}</h3>`;

  let body = '';
  if (layoutType === 'timeline') {
    // 时间线式：首行标题、次行副信息、其余为要点（同工作经历）
    let items = '';
    const blocks = (section.content || '').split(/\n\s*\n/).map(b => b.trim()).filter(Boolean);
    blocks.forEach(block => {
      const ls = block.split('\n').map(l => l.trim()).filter(Boolean);
      if (!ls.length) return;
      items += `
        <div class="resume-item">
          <h4>${inlineMd(ls[0])}</h4>
          ${ls[1] ? `<div class="item-meta">${escapeHtml(ls[1])}</div>` : ''}
          ${ls.length > 2 ? `<ul>${linesToHtml(ls.slice(2))}</ul>` : ''}
        </div>`;
    });
    body = items || `<p>${escapeHtml(section.content || '')}</p>`;
  } else if (layoutType === 'grid') {
    // 网格式：每行一个格（类似技能标签）
    body = `<div class="custom-grid">${lines.map(l => `<span class="custom-grid-cell">${inlineMd(l.replace(/^[-•·]\s*/, ''))}</span>`).join('')}</div>`;
  } else if (layoutType === 'plain') {
    // 纯文本式：段落
    body = lines.map(l => `<p>${inlineMd(l)}</p>`).join('') || `<p>${escapeHtml(section.content || '')}</p>`;
  } else {
    // 列表式（默认）：项目符号
    body = lines.length
      ? `<ul>${lines.map(l => `<li>${inlineMd(l.replace(/^[-•·]\s*/, ''))}</li>`).join('')}</ul>`
      : `<p>${escapeHtml(section.content || '')}</p>`;
  }

  return `<div class="resume-section"${sectionStyleAttr(section.id)}>${head}${body}</div>`;
}

/* ---------------- 缩放 ---------------- */
function updateZoom() {
  const scale = currentState.zoomLevel;
  const paper = elements.resumeContent.parentElement;
  paper.style.setProperty('--resume-scale', scale);
  paper.style.width = `calc(794px * ${scale})`;
  paper.style.height = `calc(1123px * ${scale})`;
  paper.style.padding = `calc(40px * ${scale})`;
}

/* ---------------- 词云位图复制到克隆体 ---------------- */
// cloneNode 只复制 canvas 元素属性、不复制像素位图，
// 导出 PDF/PNG 与全屏预览都是基于克隆体渲染的，先把实时画布上的词云位图画到克隆体上。
function copyCloudToClone(root) {
  if (!root) return;
  const live = elements.resumeContent.querySelector('.skill-wordcloud-canvas');
  const clone = root.querySelector('.skill-wordcloud-canvas');
  if (!live || !clone) return;
  clone.width = live.width;
  clone.height = live.height;
  const ctx = clone.getContext('2d');
  if (ctx) ctx.drawImage(live, 0, 0);
}

/* ---------------- 全屏预览 ---------------- */
function showFullscreenPreview() {
  const modalContent = elements.resumeContent.cloneNode(true);
  copyCloudToClone(modalContent);
  modalContent.classList.add('pdf-export');
  modalContent.style.width = '794px';
  modalContent.style.height = '1123px';
  modalContent.style.transform = 'none';
  modalContent.style.padding = '40px';
  modalContent.style.setProperty('--resume-scale', '1', 'important');
  modalContent.querySelectorAll('*').forEach(el => {
    el.style.fontSize = ''; el.style.padding = ''; el.style.margin = '';
    el.style.gap = ''; el.style.borderWidth = ''; el.style.width = ''; el.style.height = '';
  });
  elements.modalPreview.style.display = 'flex';
  elements.modalPreview.style.justifyContent = 'center';
  elements.modalPreview.style.alignItems = 'flex-start';
  elements.modalPreview.style.padding = '20px';
  elements.modalPreview.innerHTML = '';
  elements.modalPreview.appendChild(modalContent);
  elements.previewModal.style.display = 'flex';
}

/* ---------------- 导出：多页 PDF ---------------- */
async function downloadAsPDF() {
  try {
    const { jsPDF } = window.jspdf;
    const pageW = 794, pageH = 1123;
    const temp = elements.resumeContent.cloneNode(true);
    temp.classList.add('pdf-export');
    temp.style.width = pageW + 'px';
    temp.style.height = 'auto';
    temp.style.padding = '40px';
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    temp.style.top = '0';
    temp.style.setProperty('--resume-scale', '1', 'important');
    copyCloudToClone(temp);
    document.body.appendChild(temp);

    // 等待词云 canvas 渲染完成
    await new Promise(resolve => setTimeout(resolve, 120));

    const canvas = await html2canvas(temp, {
      scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff',
      windowWidth: pageW, windowHeight: Math.max(temp.scrollHeight, pageH)
    });
    document.body.removeChild(temp);

    const totalH = canvas.height;
    const pageHpx = pageH * 2; // 与 scale 对齐
    const pageCount = Math.max(1, Math.ceil(totalH / pageHpx));
    const doc = new jsPDF({ orientation: 'portrait', unit: 'px', format: [pageW, pageH], compress: true });

    for (let i = 0; i < pageCount; i++) {
      if (i > 0) doc.addPage([pageW, pageH], 'portrait');
      const pageCanvas = document.createElement('canvas');
      pageCanvas.width = canvas.width;
      pageCanvas.height = Math.min(pageHpx, totalH - i * pageHpx);
      const ctx = pageCanvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, pageCanvas.width, pageCanvas.height);
      ctx.drawImage(canvas, 0, i * pageHpx, canvas.width, pageHpx, 0, 0, canvas.width, pageHpx);
      const imgData = pageCanvas.toDataURL('image/png');
      doc.addImage(imgData, 'PNG', 0, 0, pageW, pageH);
    }

    doc.save(`${safeFileName(currentState.resumeData.title || 'resume')}.pdf`);
    showNotification(`PDF 导出成功（共 ${pageCount} 页）`, 'success');
  } catch (error) {
    console.error('PDF生成错误:', error);
    showNotification('PDF生成失败，请重试（可尝试 Ctrl+P 打印导出）', 'error');
  }
}

/* ---------------- 导出：PNG 图片 ---------------- */
async function downloadAsPNG() {
  try {
    const pageW = 794;
    const temp = elements.resumeContent.cloneNode(true);
    temp.classList.add('pdf-export');
    temp.style.width = pageW + 'px';
    temp.style.height = 'auto';
    temp.style.padding = '40px';
    temp.style.position = 'absolute';
    temp.style.left = '-9999px';
    temp.style.top = '0';
    temp.style.setProperty('--resume-scale', '1', 'important');
    copyCloudToClone(temp);
    document.body.appendChild(temp);
    await new Promise(resolve => setTimeout(resolve, 120));

    const canvas = await html2canvas(temp, {
      scale: 2, useCORS: true, logging: false, backgroundColor: '#ffffff'
    });
    document.body.removeChild(temp);

    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `${safeFileName(currentState.resumeData.title || 'resume')}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showNotification('PNG 图片导出成功', 'success');
  } catch (error) {
    console.error('PNG生成错误:', error);
    showNotification('PNG生成失败，请重试', 'error');
  }
}

function safeFileName(name) {
  return String(name).replace(/[\\/:*?"<>|\s]+/g, '_');
}

/* ---------------- 打印 ---------------- */
function printResume() {
  window.print();
}

/* ---------------- 文件上传（TXT 等） ---------------- */
function handleFileUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      if (file.type === 'text/plain' || /\.(txt|md)$/i.test(file.name)) {
        parseTextResume(e.target.result);
      } else if (/\.json$/i.test(file.name)) {
        importJsonFromText(e.target.result, true);
      } else {
        showNotification('已上传，请手动复制内容到表单中', 'info');
      }
      elements.resumeUpload.value = '';
    } catch (error) {
      console.error('文件解析错误:', error);
      showNotification('文件解析失败', 'error');
    }
  };
  if (file.type === 'text/plain' || /\.(txt|md|json)$/i.test(file.name)) {
    reader.readAsText(file);
  } else {
    showNotification('暂不支持此文件格式，支持 TXT / MD / JSON', 'warning');
  }
}

/* ---------------- 照片上传 ---------------- */
function handlePhotoUpload(event) {
  const file = event.target.files[0];
  if (!file) return;
  if (!file.type.match('image.*')) { showNotification('请选择图片文件 (JPEG, PNG等)', 'warning'); return; }
  if (file.size > 2 * 1024 * 1024) { showNotification('图片大小不能超过2MB', 'warning'); return; }
  const reader = new FileReader();
  reader.onload = function (e) {
    currentState.resumeData.photo = e.target.result;
    updatePhotoPreview(currentState.resumeData.photo);
    updateResumePreview();
    showNotification('照片上传成功', 'success');
  };
  reader.onerror = function () { showNotification('照片读取失败', 'error'); };
  reader.readAsDataURL(file);
}

function updatePhotoPreview(photoData) {
  elements.photoPreview.innerHTML = photoData
    ? `<img src="${photoData}" alt="照片预览">`
    : `<div class="photo-placeholder">${USER_SVG}<span>暂无照片</span></div>`;
}

/* ---------------- 文本简历解析 ---------------- */
function parseTextResume(text) {
  const lines = text.split('\n').map(l => l.trim()).filter(Boolean);
  // 简单启发式：优先尝试把内容按空行分组，全部放入工作经历
  currentState.resumeData.workExperience = lines.join('\n');
  updateFormFields();
  updateResumePreview();
  showNotification('简历内容已加载，请检查并调整', 'success');
}

/* ---------------- 示例/重置 ---------------- */
function loadExampleData() {
  if (window.resumeExamples && window.resumeExamples[currentState.template]) {
    const example = window.resumeExamples[currentState.template];
    if (confirm(`是否加载${resumeTemplates[currentState.template].name}示例数据？当前内容将被替换。`)) {
      currentState.resumeData = Object.assign(defaultResumeData(), {
        title: example.title, personalInfo: example.personalInfo,
        personalStatement: example.personalStatement || '',
        workExperience: example.workExperience || '', education: example.education || '',
        campusExperience: example.campusExperience || '', skills: example.skills || '',
        additionalInfo: example.additionalInfo || '', photo: currentState.resumeData.photo || null
      });
      updateFormFields();
      updateResumePreview();
      showNotification('示例数据加载成功！', 'success');
    }
  } else {
    showNotification('暂无此模板的示例数据', 'warning');
  }
}

function resetForm() {
  if (confirm('确定要重置所有内容吗？当前编辑的内容将丢失。')) {
    currentState.resumeData = Object.assign(defaultResumeData(), {
      title: resumeTemplates[currentState.template].defaultTitle
    });
    updatePhotoPreview(null);
    updateFormFields();
    updateResumePreview();
    showNotification('表单已重置', 'info');
  }
}

/* ---------------- JSON 导出（完整状态） ---------------- */
function buildExportData(includePhoto) {
  return {
    app: 'resume-builder',
    version: APP_VERSION,
    template: currentState.template,
    resumeData: includePhoto ? currentState.resumeData : { ...currentState.resumeData, photo: null },
    zoomLevel: currentState.zoomLevel,
    typography: currentState.typography,
    layout: currentState.layout,
    saveTime: new Date().toISOString()
  };
}

function exportJson(includePhoto) {
  try {
    const data = buildExportData(includePhoto);
    downloadText(JSON.stringify(data, null, 2), `简历_${safeFileName(currentState.resumeData.title || '未命名')}.json`, 'application/json');
    showNotification(includePhoto ? 'JSON（含照片）导出成功' : 'JSON 导出成功', 'success');
  } catch (error) {
    console.error('保存失败:', error);
    showNotification('保存失败，请重试', 'error');
  }
}

function downloadText(text, filename, mime = 'text/plain') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/* ---------------- JSON 导入（含 v1 迁移） ---------------- */
function importJsonFromText(text, silent) {
  try {
    const json = JSON.parse(text);
    if (!json || typeof json !== 'object') throw new Error('bad json');
    if (json.app === 'resume-builder') {
      applyImportedData(json);
      showNotification('简历数据已成功加载', 'success');
      return;
    }
    // 兼容 v1 格式（无 app 字段）
    if (json.template && json.resumeData) {
      const migrated = { app: 'resume-builder', version: '1.0', ...json, layout: Object.assign(defaultLayout(), json.layout || {}) };
      applyImportedData(migrated);
      showNotification('已加载（旧版格式，已自动升级）', 'success');
      return;
    }
    throw new Error('format');
  } catch (e) {
    if (!silent) showNotification('文件格式不正确或已损坏', 'error');
    throw e;
  }
}

function applyImportedData(json) {
  currentState.template = resumeTemplates[json.template] ? json.template : currentState.template;
  if (json.resumeData) {
    const d = Object.assign(defaultResumeData(), json.resumeData);
    if (!d.customSections) d.customSections = [];
    // 导入数据不含照片时保留当前照片（历史快照默认不带照片）
    if (!d.photo) d.photo = currentState.resumeData.photo || null;
    currentState.resumeData = d;
  }
  if (json.zoomLevel) currentState.zoomLevel = json.zoomLevel;
  if (json.typography) currentState.typography = Object.assign(currentState.typography, json.typography);
  if (json.layout) {
    normalizeLayout(json);
    currentState.layout = json.layout;
  }
  updateTemplateUI();
  updateFormFields();
  initTypographyControls();
  initLayoutControls();
  updateSectionManagerUI();
  updateResumePreview();
}

/* ---------------- 历史记录 ---------------- */
function getHistory() {
  try { return JSON.parse(localStorage.getItem(HISTORY_KEY)) || []; } catch (e) { return []; }
}

function pushHistory() {
  const history = getHistory();
  const snapshot = buildExportData(false);
  snapshot.id = 'h' + Date.now();
  snapshot.label = snapshot.saveTime;
  history.push(snapshot);
  while (history.length > HISTORY_MAX) history.shift();
  try { localStorage.setItem(HISTORY_KEY, JSON.stringify(history)); } catch (e) { /* 空间不足则丢弃最旧 */ }
}

function restoreHistory(id) {
  const history = getHistory();
  const item = history.find(h => h.id === id);
  if (!item) { showNotification('未找到该历史记录', 'error'); return; }
  if (confirm('恢复该历史版本？当前内容将被替换（照片保留）。')) {
    applyImportedData(item);
    renderHistoryList();
    showNotification('已恢复历史版本', 'success');
  }
}

function deleteHistory(id) {
  const history = getHistory().filter(h => h.id !== id);
  localStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  renderHistoryList();
  showNotification('已删除该历史记录', 'info');
}

function clearHistory() {
  if (confirm('确定清空全部历史记录吗？')) {
    localStorage.removeItem(HISTORY_KEY);
    renderHistoryList();
    showNotification('历史记录已清空', 'info');
  }
}

function exportHistoryJson() {
  const history = getHistory();
  if (!history.length) { showNotification('暂无历史记录', 'warning'); return; }
  downloadText(JSON.stringify(history, null, 2), `简历历史_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`, 'application/json');
  showNotification('历史记录已导出', 'success');
}

function importHistoryJson(file) {
  const reader = new FileReader();
  reader.onload = function (e) {
    try {
      const arr = JSON.parse(e.target.result);
      if (!Array.isArray(arr)) throw new Error('bad');
      const existing = getHistory();
      arr.forEach(item => { if (item && item.id) existing.push(item); });
      while (existing.length > HISTORY_MAX * 2) existing.shift();
      localStorage.setItem(HISTORY_KEY, JSON.stringify(existing));
      renderHistoryList();
      showNotification(`已导入 ${arr.length} 条历史记录`, 'success');
    } catch (err) {
      showNotification('历史文件格式不正确', 'error');
    }
  };
  reader.readAsText(file);
}

function renderHistoryList() {
  if (!elements.historyList) return;
  const history = getHistory();
  elements.historyList.innerHTML = '';
  if (!history.length) {
    elements.historyList.innerHTML = '<div class="history-empty">暂无历史记录<br><span>编辑内容时会自动保存快照</span></div>';
    return;
  }
  history.slice().reverse().forEach(h => {
    const time = h.saveTime ? new Date(h.saveTime).toLocaleString() : '未知时间';
    const item = document.createElement('div');
    item.className = 'history-item';
    item.innerHTML = `
      <div class="history-item-info">
        <div class="history-item-time">🕐 ${time}</div>
        <div class="history-item-title">${escapeHtml(h.resumeData && h.resumeData.title || '未命名简历')} · ${escapeHtml(resumeTemplates[h.template] ? resumeTemplates[h.template].name : '')}</div>
      </div>
      <div class="history-item-actions">
        <button type="button" class="btn-mini btn-mini-primary" data-action="restore" data-id="${h.id}">恢复</button>
        <button type="button" class="btn-mini btn-mini-danger" data-action="delete" data-id="${h.id}">删除</button>
      </div>`;
    elements.historyList.appendChild(item);
  });
  elements.historyList.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      if (btn.dataset.action === 'restore') restoreHistory(id);
      else deleteHistory(id);
    });
  });
}

/* ---------------- 区块管理（含拖动排序） ---------------- */
function isCustomId(id) { return String(id).indexOf('custom-') === 0; }

function sectionMeta(id) {
  const data = currentState.resumeData;
  const layout = currentState.layout;
  if (isCustomId(id)) {
    const sec = (data.customSections || []).find(s => s.id === id) || {};
    return { title: sec.title || '', icon: normalizeIcon(sec.icon), layoutType: sec.layout || 'bullets', col: sec.col || 'right' };
  }
  return {
    title: layout.sectionTitles[id] || '',
    icon: getSectionIcon(id),
    layoutType: '',
    col: (layout.sectionCols && layout.sectionCols[id]) || 'right'
  };
}

function setSectionMeta(id, patch) {
  const layout = currentState.layout;
  if (isCustomId(id)) {
    const sec = (currentState.resumeData.customSections || []).find(s => s.id === id);
    if (!sec) return;
    if (patch.title !== undefined) sec.title = patch.title;
    if (patch.icon !== undefined) sec.icon = patch.icon;
    if (patch.layoutType !== undefined) sec.layout = patch.layoutType;
    if (patch.col !== undefined) sec.col = patch.col;
  } else {
    if (patch.title !== undefined) layout.sectionTitles[id] = patch.title;
    if (patch.icon !== undefined) layout.sectionIcons[id] = patch.icon;
    if (patch.col !== undefined) layout.sectionCols[id] = patch.col;
  }
  if (patch.enabled !== undefined) layout.sectionEnabled[id] = patch.enabled;
}

function updateSectionManagerUI() {
  const list = elements.sectionManagerList;
  if (!list) return;
  const layout = currentState.layout;
  const icons = { work: '💼', campus: '🎓', education: '📚', skills: '🛠', additional: '⭐' };
  const layoutNames = { bullets: '列表', timeline: '时间线', grid: '网格', plain: '纯文本' };

  list.innerHTML = '';
  layout.sectionOrder.forEach((id, idx) => {
    const meta = sectionMeta(id);
    const custom = isCustomId(id);
    const item = document.createElement('div');
    item.className = 'section-manager-item';
    item.draggable = true;
    item.dataset.id = id;
    item.innerHTML = `
      <div class="sm-drag-handle" title="拖动调整顺序">⠿</div>
      <div class="sm-item-main">
        <span class="sm-icon">${custom ? '📄' : (icons[id] || '📄')}</span>
        <input type="text" class="sm-title-input" data-id="${id}" value="${escapeHtml(meta.title)}" placeholder="区块标题">
        <button type="button" class="sm-icon-pick" data-id="${id}" title="标题前图标：经典/符号/自定义/上传图片/无">${iconChipHtml(meta.icon)}</button>
        <button type="button" class="sm-style-pick" data-id="${id}" title="区块独立样式：字体/字号/颜色/分割线/图标">Aa</button>
        ${custom ? `
          <select class="sm-layout-select" data-id="${id}" title="区块版式">
            ${Object.keys(layoutNames).map(k => `<option value="${k}" ${meta.layoutType === k ? 'selected' : ''}>${layoutNames[k]}</option>`).join('')}
          </select>
        ` : ''}
      </div>
      <div class="sm-item-actions">
        <select class="sm-col-select" data-id="${id}" title="双栏版式时所在列">
          <option value="right" ${meta.col !== 'left' ? 'selected' : ''}>右列</option>
          <option value="left" ${meta.col === 'left' ? 'selected' : ''}>左列</option>
        </select>
        <label class="sm-toggle" title="显示/隐藏">
          <input type="checkbox" data-id="${id}" class="sm-enabled" ${layout.sectionEnabled[id] !== false ? 'checked' : ''}>
          <span>显示</span>
        </label>
        <button type="button" class="btn-mini sm-up" data-id="${id}" ${idx === 0 ? 'disabled' : ''}>↑</button>
        <button type="button" class="btn-mini sm-down" data-id="${id}" ${idx === layout.sectionOrder.length - 1 ? 'disabled' : ''}>↓</button>
        ${custom ? `<button type="button" class="btn-mini btn-mini-danger sm-del" data-id="${id}">删</button>` : ''}
      </div>`;
    list.appendChild(item);
  });

  // 输入/选择事件
  list.querySelectorAll('.sm-title-input').forEach(inp => {
    inp.addEventListener('input', e => { setSectionMeta(e.target.dataset.id, { title: e.target.value }); updateResumePreview(); });
  });
  list.querySelectorAll('.sm-icon-pick').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = btn.dataset.id;
      openIconPicker(btn, sectionMeta(id).icon, cfg => {
        setSectionMeta(id, { icon: cfg });
        updateSectionManagerUI();
        updateResumePreview();
      });
    });
  });
  list.querySelectorAll('.sm-style-pick').forEach(btn => {
    btn.addEventListener('click', e => {
      const id = btn.dataset.id;
      openStylePicker(btn, getSectionStyle(id), st => {
        setSectionStyle(id, st);
        updateSectionManagerUI();
        updateResumePreview();
      });
    });
  });
  list.querySelectorAll('.sm-layout-select').forEach(sel => {
    sel.addEventListener('change', e => { setSectionMeta(e.target.dataset.id, { layoutType: e.target.value }); updateResumePreview(); });
  });
  list.querySelectorAll('.sm-col-select').forEach(sel => {
    sel.addEventListener('change', e => { setSectionMeta(e.target.dataset.id, { col: e.target.value }); updateResumePreview(); });
  });
  list.querySelectorAll('.sm-enabled').forEach(cb => {
    cb.addEventListener('change', e => { setSectionMeta(e.target.dataset.id, { enabled: e.target.checked }); updateResumePreview(); });
  });
  list.querySelectorAll('.sm-up').forEach(btn => {
    btn.addEventListener('click', e => moveSection(e.target.closest('button').dataset.id, -1));
  });
  list.querySelectorAll('.sm-down').forEach(btn => {
    btn.addEventListener('click', e => moveSection(e.target.closest('button').dataset.id, 1));
  });
  list.querySelectorAll('.sm-del').forEach(btn => {
    btn.addEventListener('click', e => removeCustomSection(e.target.closest('button').dataset.id));
  });

  // 拖动排序（HTML5 DnD）
  let dragId = null;
  list.querySelectorAll('.section-manager-item').forEach(item => {
    item.addEventListener('dragstart', e => {
      dragId = item.dataset.id;
      item.classList.add('sm-dragging');
      e.dataTransfer.effectAllowed = 'move';
      try { e.dataTransfer.setData('text/plain', item.dataset.id); } catch (err) { /* ignore */ }
    });
    item.addEventListener('dragend', () => {
      item.classList.remove('sm-dragging');
      list.querySelectorAll('.section-manager-item').forEach(x => x.classList.remove('sm-drag-over'));
    });
    item.addEventListener('dragover', e => {
      e.preventDefault();
      e.dataTransfer.dropEffect = 'move';
      list.querySelectorAll('.section-manager-item').forEach(x => x.classList.remove('sm-drag-over'));
      item.classList.add('sm-drag-over');
    });
    item.addEventListener('drop', e => {
      e.preventDefault();
      const fromId = (e.dataTransfer.getData && e.dataTransfer.getData('text/plain')) || dragId;
      const toId = item.dataset.id;
      list.querySelectorAll('.section-manager-item').forEach(x => x.classList.remove('sm-drag-over'));
      if (fromId && toId && fromId !== toId) {
        reorderSection(fromId, toId);
        showNotification('区块顺序已调整（拖动）', 'info');
      }
    });
  });
}

/* ---------------- 图标选择器（弹层：经典 SVG / 符号 / 自定义字符 / 上传图片 / 无） ---------------- */
let iconPickerEl = null;
let iconPickerOutsideHandler = null;   // 唯一的 document 级外部点击监听（避免残留累积）

function closeIconPicker() {
  if (iconPickerOutsideHandler) {
    document.removeEventListener('click', iconPickerOutsideHandler);
    iconPickerOutsideHandler = null;
  }
  if (iconPickerEl && iconPickerEl.parentNode) iconPickerEl.parentNode.removeChild(iconPickerEl);
  iconPickerEl = null;
}

function openIconPicker(anchor, current, onPick, opts = {}) {
  closeIconPicker();
  const panel = document.createElement('div');
  panel.className = 'icon-picker';
  panel.innerHTML = `
    <div class="ip-head"><span>选择图标</span><button type="button" class="ip-close" title="关闭">&times;</button></div>
    <div class="ip-label">经典图标</div>
    <div class="ip-classic">
      ${Object.entries(CLASSIC_ICONS).map(([k, ic]) => `
        <button type="button" class="ip-thumb" data-k="${k}" title="${ic.name}">${ic.svg}<span class="ip-tname">${ic.name}</span></button>`).join('')}
    </div>
    <div class="ip-label">符号</div>
    <div class="ip-symbols">
      ${PRESET_SYMBOLS.filter(s => s).map(s => `<button type="button" class="ip-thumb ip-sym" data-s="${s}">${s}</button>`).join('')}
    </div>
    <div class="ip-label">自定义字符 / 上传图片</div>
    <div class="ip-custom">
      <input type="text" class="ip-custom-input" maxlength="2" placeholder="输入 1~2 个字符" value="">
      <button type="button" class="ip-btn ip-apply">应用</button>
      <label class="ip-btn ip-upload">上传图片<input type="file" accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml,.png,.jpg,.jpeg,.gif,.webp,.svg" class="ip-file" hidden></label>
    </div>
    <div class="ip-footer">
      ${opts.allowAuto ? '<button type="button" class="ip-btn ip-auto">恢复默认</button>' : ''}
      <button type="button" class="ip-btn ip-none">无</button>
    </div>`;
  document.body.appendChild(panel);
  iconPickerEl = panel;

  // 定位（锚点下方）
  const rect = anchor.getBoundingClientRect();
  const pw = panel.offsetWidth || 320;
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
  let top = rect.bottom + 6;
  if (top + panel.offsetHeight > window.innerHeight - 8) top = Math.max(8, rect.top - panel.offsetHeight - 6);
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';

  function pick(cfg) {
    closeIconPicker();
    if (onPick) onPick(cfg);
  }

  // 选择器内部点击在冒泡到面板时停止传播，避免误触 document 的"点击外部关闭"
  panel.addEventListener('click', e => { e.stopPropagation(); });

  panel.querySelectorAll('.ip-thumb[data-k]').forEach(btn => {
    btn.addEventListener('click', () => pick({ type: 'svg', value: btn.dataset.k }));
  });
  panel.querySelectorAll('.ip-sym').forEach(btn => {
    btn.addEventListener('click', () => pick({ type: 'symbol', value: btn.dataset.s }));
  });
  panel.querySelector('.ip-apply').addEventListener('click', () => {
    const v = panel.querySelector('.ip-custom-input').value.trim();
    if (v) pick({ type: 'symbol', value: v });
  });
  panel.querySelector('.ip-none').addEventListener('click', () => pick({ type: 'none', value: '' }));
  if (opts.allowAuto) {
    panel.querySelector('.ip-auto').addEventListener('click', () => pick('auto'));
  }
  panel.querySelector('.ip-close').addEventListener('click', () => closeIconPicker());

  const fileInput = panel.querySelector('.ip-file');
  fileInput.addEventListener('change', e => {
    const file = fileInput.files && fileInput.files[0];
    if (!file) return;
    const isImage = /^image\//i.test(file.type || '') || /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name || '');
    if (!isImage) { showNotification('请选择图片文件（PNG/JPG/GIF/WebP/SVG）', 'warning'); fileInput.value = ''; return; }
    if (file.size > 500 * 1024) { showNotification('图片请小于 500KB', 'warning'); fileInput.value = ''; return; }
    const reader = new FileReader();
    reader.onload = ev => {
      const img = new Image();
      img.onload = () => {
        try {
          const MAX = 96;
          let w = img.naturalWidth || img.width || MAX;
          let h = img.naturalHeight || img.height || MAX;
          if (w <= 0 || h <= 0) { w = MAX; h = MAX; }
          if (Math.max(w, h) > MAX) {
            const r = MAX / Math.max(w, h);
            w = Math.round(w * r); h = Math.round(h * r);
          }
          const canvas = document.createElement('canvas');
          canvas.width = w; canvas.height = h;
          canvas.getContext('2d').drawImage(img, 0, 0, w, h);
          pick({ type: 'image', value: canvas.toDataURL('image/png') });
        } catch (err) {
          console.error('图标图片处理失败:', err);
          // 兜底：直接使用原图 dataURL
          pick({ type: 'image', value: ev.target.result });
        }
      };
      img.onerror = () => { showNotification('图片读取失败，请换一张', 'error'); fileInput.value = ''; };
      img.src = ev.target.result;
    };
    reader.onerror = () => { showNotification('图片读取失败', 'error'); fileInput.value = ''; };
    reader.readAsDataURL(file);
    // 允许再次选择同一文件
    fileInput.value = '';
  });

  // 唯一的 document 级外部点击监听：注册在本次打开之后，避免吞掉打开动作本身
  iconPickerOutsideHandler = function outside(ev) {
    if (iconPickerEl && !iconPickerEl.contains(ev.target)) closeIconPicker();
  };
  setTimeout(() => {
    if (iconPickerEl === panel) document.addEventListener('click', iconPickerOutsideHandler);
  }, 0);
}

/* ---------------- 区块独立样式弹层（字体/字号/颜色/分割线/图标颜色大小） ---------------- */
function openStylePicker(anchor, current, onApply) {
  closeIconPicker();
  const s = (current && typeof current === 'object') ? current : {};
  const panel = document.createElement('div');
  panel.className = 'icon-picker style-picker';
  const opt = (v, label) => `<option value="${v}" ${String(s.size || '') === String(v) ? 'selected' : ''}>${label}</option>`;

  panel.innerHTML = `
    <div class="ip-head"><span>区块独立样式</span><button type="button" class="ip-close" title="关闭">&times;</button></div>
    <div class="sp-row"><span class="sp-label">区块字体</span>
      <select class="sp-select" data-k="font">
        ${FONT_CHOICES.map(f => `<option value="${f.value}" ${s.font === f.value ? 'selected' : ''}>${f.name}</option>`).join('')}
      </select>
    </div>
    <div class="sp-row"><span class="sp-label">区块字号</span>
      <select class="sp-select" data-k="size">
        <option value="">继承全局</option>
        <option value="0.85" ${String(s.size) === '0.85' ? 'selected' : ''}>更小</option>
        <option value="1" ${String(s.size) === '1' ? 'selected' : ''}>标准</option>
        <option value="1.15" ${String(s.size) === '1.15' ? 'selected' : ''}>较大</option>
        <option value="1.3" ${String(s.size) === '1.3' ? 'selected' : ''}>更大</option>
      </select>
    </div>
    <div class="sp-row"><span class="sp-label">标题颜色</span>
      <input type="color" class="sp-color" data-k="titleColor" value="${s.titleColor || '#2563eb'}">
      <span class="sp-tip">${s.titleColor ? '已覆盖' : '继承主题'}</span>
      <button type="button" class="sp-reset" data-k="titleColor" title="恢复继承">重置</button>
    </div>
    <div class="sp-row"><span class="sp-label">分割线样式</span>
      <select class="sp-select" data-k="lineStyle">
        <option value="" ${!s.lineStyle ? 'selected' : ''}>继承（实线）</option>
        <option value="solid" ${s.lineStyle === 'solid' ? 'selected' : ''}>实线</option>
        <option value="dashed" ${s.lineStyle === 'dashed' ? 'selected' : ''}>虚线</option>
        <option value="dotted" ${s.lineStyle === 'dotted' ? 'selected' : ''}>点线</option>
        <option value="none" ${s.lineStyle === 'none' ? 'selected' : ''}>无</option>
      </select>
    </div>
    <div class="sp-row"><span class="sp-label">分割线颜色</span>
      <input type="color" class="sp-color" data-k="lineColor" value="${s.lineColor || '#2563eb'}">
      <button type="button" class="sp-reset" data-k="lineColor" title="恢复继承">重置</button>
    </div>
    <div class="sp-row"><span class="sp-label">分割线粗细</span>
      <select class="sp-select" data-k="lineWidth">
        <option value="" ${!s.lineWidth ? 'selected' : ''}>继承</option>
        <option value="1" ${String(s.lineWidth) === '1' ? 'selected' : ''}>细</option>
        <option value="2" ${String(s.lineWidth) === '2' ? 'selected' : ''}>中</option>
        <option value="3" ${String(s.lineWidth) === '3' ? 'selected' : ''}>粗</option>
      </select>
    </div>
    <div class="sp-row"><span class="sp-label">图标颜色</span>
      <input type="color" class="sp-color" data-k="iconColor" value="${s.iconColor || '#2563eb'}">
      <button type="button" class="sp-reset" data-k="iconColor" title="恢复继承">重置</button>
    </div>
    <div class="sp-row"><span class="sp-label">图标大小</span>
      <select class="sp-select" data-k="iconScale">
        <option value="" ${!s.iconScale ? 'selected' : ''}>继承</option>
        <option value="0.75" ${String(s.iconScale) === '0.75' ? 'selected' : ''}>更小</option>
        <option value="1" ${String(s.iconScale) === '1' ? 'selected' : ''}>标准</option>
        <option value="1.2" ${String(s.iconScale) === '1.2' ? 'selected' : ''}>较大</option>
      </select>
    </div>
    <div class="sp-footer">
      <button type="button" class="ip-btn sp-all-reset">全部恢复默认</button>
    </div>`;
  document.body.appendChild(panel);
  iconPickerEl = panel;

  // 定位
  const rect = anchor.getBoundingClientRect();
  const pw = panel.offsetWidth || 300;
  let left = rect.left + rect.width / 2 - pw / 2;
  left = Math.max(8, Math.min(left, window.innerWidth - pw - 8));
  let top = rect.bottom + 6;
  if (top + panel.offsetHeight > window.innerHeight - 8) top = Math.max(8, rect.top - panel.offsetHeight - 6);
  panel.style.left = left + 'px';
  panel.style.top = top + 'px';

  panel.addEventListener('click', e => { e.stopPropagation(); });
  panel.querySelector('.ip-close').addEventListener('click', () => closeIconPicker());

  // 标记当前已显式设置的字段（重置后可真正恢复"继承"）
  Object.keys(s).forEach(k => {
    const el = panel.querySelector(`[data-k="${k}"]`);
    if (el) el.dataset.set = '1';
  });

  /** 收集当前面板值：仅包含用户显式设置的字段 */
  function collect() {
    const st = {};
    const c = k => panel.querySelector(`[data-k="${k}"]`);
    const grab = (k, conv) => {
      const el = c(k);
      if (el.dataset.set === '1' && el.value !== '' && el.value !== null) {
        st[k] = conv ? conv(el.value) : el.value;
      }
    };
    grab('font');
    grab('size', parseFloat);
    grab('titleColor');
    grab('lineStyle');
    grab('lineColor');
    grab('lineWidth', parseInt);
    grab('iconColor');
    grab('iconScale', parseFloat);
    return st;
  }

  function apply() { if (onApply) onApply(collect()); }

  panel.querySelectorAll('.sp-select, .sp-color').forEach(el => {
    el.addEventListener('input', () => { el.dataset.set = '1'; apply(); });
    el.addEventListener('change', () => { el.dataset.set = '1'; apply(); });
  });
  panel.querySelectorAll('.sp-reset').forEach(btn => {
    btn.addEventListener('click', () => {
      const k = btn.dataset.k;
      const el = panel.querySelector(`[data-k="${k}"]`);
      if (el) {
        el.value = /Color$/.test(k) ? '#2563eb' : '';
        el.dataset.set = '';
        apply();
      }
    });
  });
  panel.querySelector('.sp-all-reset').addEventListener('click', () => {
    if (onApply) onApply({});
    closeIconPicker();
  });

  iconPickerOutsideHandler = function outside(ev) {
    if (iconPickerEl && !iconPickerEl.contains(ev.target)) closeIconPicker();
  };
  setTimeout(() => {
    if (iconPickerEl === panel) document.addEventListener('click', iconPickerOutsideHandler);
  }, 0);
}

/* 拖动重排：把 fromId 移动到 toId 的位置（目标位置之前） */
function reorderSection(fromId, toId) {
  const order = currentState.layout.sectionOrder;
  const from = order.indexOf(fromId);
  const to = order.indexOf(toId);
  if (from < 0 || to < 0 || from === to) return;
  const [moved] = order.splice(from, 1);
  const newTo = order.indexOf(toId);
  order.splice(newTo, 0, moved);
  updateSectionManagerUI();
  updateResumePreview();
}

function moveSection(id, dir) {
  const order = currentState.layout.sectionOrder;
  const idx = order.indexOf(id);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= order.length) return;
  [order[idx], order[target]] = [order[target], order[idx]];
  updateSectionManagerUI();
  updateResumePreview();
  showNotification('区块顺序已调整', 'info');
}

/* ---------------- 自定义区块 ---------------- */
function addCustomSection() {
  const sec = {
    id: 'custom-section-' + Date.now(),
    title: '自定义区块标题',
    content: '自定义区块内容',
    layout: 'bullets',        // bullets | timeline | grid | plain
    icon: { type: 'svg', value: 'star' },  // 经典图标/符号/自定义/上传图片/无
    col: 'right'
  };
  currentState.resumeData.customSections.push(sec);
  currentState.layout.sectionOrder.push(sec.id);   // 参与统一排序（可拖动）
  updateCustomSectionsUI();
  updateSectionManagerUI();
  updateResumePreview();
  showNotification('已添加自定义区块（可在区块管理中拖动排序/设置版式/图标）', 'success');
}

function moveCustomSectionUp(id) { moveCustomSection(id, -1); }
function moveCustomSectionDown(id) { moveCustomSection(id, 1); }

function moveCustomSection(id, dir) {
  const arr = currentState.resumeData.customSections;
  const order = currentState.layout.sectionOrder;
  const idx = arr.findIndex(s => s.id === id);
  const target = idx + dir;
  if (idx < 0 || target < 0 || target >= arr.length) return;
  [arr[idx], arr[target]] = [arr[target], arr[idx]];
  // 同步 sectionOrder 中的相对顺序
  const oi = order.indexOf(id);
  const oo = order.indexOf(arr[idx].id);
  if (oi >= 0 && oo >= 0) { [order[oi], order[oo]] = [order[oo], order[oi]]; }
  updateCustomSectionsUI();
  updateSectionManagerUI();
  updateResumePreview();
}

function removeCustomSection(id) {
  if (confirm('确定要删除这个区块吗？')) {
    currentState.resumeData.customSections = currentState.resumeData.customSections.filter(s => s.id !== id);
    currentState.layout.sectionOrder = currentState.layout.sectionOrder.filter(x => x !== id);
    updateCustomSectionsUI();
    updateSectionManagerUI();
    updateResumePreview();
    showNotification('已删除自定义区块', 'info');
  }
}

function updateCustomSectionsUI() {
  const list = elements.customSectionsList;
  if (!list) return;
  list.innerHTML = '';
  currentState.resumeData.customSections.forEach((section, index) => {
    const el = document.createElement('div');
    el.className = 'custom-section-item';
    el.innerHTML = `
      <div class="custom-section-header">
        <strong>区块 ${index + 1}</strong>
        <div class="custom-section-actions">
          <button type="button" class="move-up" data-id="${section.id}" ${index === 0 ? 'disabled' : ''} title="上移"><i class="fas fa-arrow-up"></i></button>
          <button type="button" class="move-down" data-id="${section.id}" ${index === currentState.resumeData.customSections.length - 1 ? 'disabled' : ''} title="下移"><i class="fas fa-arrow-down"></i></button>
          <button type="button" class="delete-custom-section" data-id="${section.id}"><i class="fas fa-trash"></i> 删除</button>
        </div>
      </div>
      <div class="custom-section-content-wrapper">
        <input type="text" class="custom-section-title-input" data-id="${section.id}" value="${escapeHtml(section.title)}" placeholder="区块标题">
        <textarea class="custom-section-content-input" data-id="${section.id}" placeholder="区块内容" rows="3">${escapeHtml(section.content)}</textarea>
      </div>`;
    list.appendChild(el);
  });

  list.querySelectorAll('.delete-custom-section').forEach(btn => {
    btn.addEventListener('click', e => removeCustomSection(e.target.closest('.delete-custom-section').dataset.id));
  });
  list.querySelectorAll('.move-up').forEach(btn => {
    btn.addEventListener('click', e => moveCustomSectionUp(e.target.closest('.move-up').dataset.id));
  });
  list.querySelectorAll('.move-down').forEach(btn => {
    btn.addEventListener('click', e => moveCustomSectionDown(e.target.closest('.move-down').dataset.id));
  });
  list.querySelectorAll('.custom-section-title-input').forEach(inp => {
    inp.addEventListener('input', e => {
      const s = currentState.resumeData.customSections.find(x => x.id === e.target.dataset.id);
      if (s) { s.title = e.target.value; updateResumePreview(); }
    });
  });
  list.querySelectorAll('.custom-section-content-input').forEach(ta => {
    ta.addEventListener('input', e => {
      const s = currentState.resumeData.customSections.find(x => x.id === e.target.dataset.id);
      if (s) { s.content = e.target.value; updateResumePreview(); }
    });
  });
}

/* ---------------- 本地保存/加载 ---------------- */
function saveResumeData() {
  downloadText(JSON.stringify(buildExportData(true), null, 2),
    `简历_${safeFileName(currentState.resumeData.title || '未命名')}.json`, 'application/json');
  showNotification('简历数据已保存到本地文件', 'success');
}

function loadResumeDataFromFile(file) {
  const reader = new FileReader();
  reader.onload = function (e) {
    try { importJsonFromText(e.target.result); }
    catch (err) { showNotification('文件格式不正确或已损坏', 'error'); }
  };
  reader.onerror = function () { showNotification('文件读取失败', 'error'); };
  reader.readAsText(file);
}

/* ---------------- 自动保存 + 历史快照 ---------------- */
function initLocalStorageAutoSave() {
  const saved = localStorage.getItem('resumeBuilderData');
  if (saved) {
    try {
      const d = JSON.parse(saved);
      if (confirm('检测到上次保存的简历数据，是否加载？')) {
        applyImportedData(d);
        showNotification('已恢复上次编辑的内容', 'success');
      }
    } catch (e) {
      localStorage.removeItem('resumeBuilderData');
    }
  }

  let saveTimeout, historyTimeout;
  function schedule() {
    clearTimeout(saveTimeout);
    saveTimeout = setTimeout(() => {
      try { localStorage.setItem('resumeBuilderData', JSON.stringify(buildExportData(false))); } catch (e) { /* ignore */ }
    }, 1500);
    clearTimeout(historyTimeout);
    historyTimeout = setTimeout(() => pushHistory(), 4000);
  }

  [elements.resumeTitle, elements.personalInfo, elements.personalStatement, elements.workExperience,
   elements.education, elements.campusExperience, elements.skills, elements.additionalInfo]
    .forEach(input => { if (input) input.addEventListener('input', schedule); });
}

/* ---------------- 通知 ---------------- */
function showNotification(message, type = 'info') {
  const existing = document.querySelector('.notification');
  if (existing) existing.remove();
  const n = document.createElement('div');
  n.className = `notification notification-${type}`;
  const icon = type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle';
  n.innerHTML = `<i class="fas fa-${icon}"></i><span>${message}</span>`;
  document.body.appendChild(n);
  setTimeout(() => {
    if (n.parentNode) { n.style.animation = 'slideOut 0.3s ease'; setTimeout(() => n.remove(), 300); }
  }, 3200);
}

/* ---------------- 事件监听 ---------------- */
function setupEventListeners() {
  elements.templateCards.forEach(card => {
    card.addEventListener('click', () => {
      currentState.template = card.dataset.template;
      currentState.resumeData.title = resumeTemplates[currentState.template].defaultTitle;
      updateTemplateUI();
      updateFormFields();
      updateResumePreview();
    });
  });

  const bind = (el, key) => {
    if (!el) return;
    el.addEventListener('input', () => {
      currentState.resumeData[key] = el.value;
      updateResumePreview();
    });
  };
  bind(elements.resumeTitle, 'title');
  if (elements.personalInfo) elements.personalInfo.addEventListener('input', () => {
    currentState.resumeData.personalInfo = elements.personalInfo.value;
    renderPersonalItemsEditor();
    updateResumePreview();
  });
  // 个人信息条目编辑器：新增 / 文本模式切换
  if (elements.addPersonalItemBtn) elements.addPersonalItemBtn.addEventListener('click', addPersonalItem);
  if (elements.personalRawToggle) elements.personalRawToggle.addEventListener('click', () => {
    const raw = elements.personalInfo;
    if (raw) {
      const hidden = raw.style.display === 'none';
      raw.style.display = hidden ? '' : 'none';
      elements.personalRawToggle.textContent = hidden ? '✏️ 收起文本模式' : '✏️ 直接编辑文本';
      if (hidden) raw.value = currentState.resumeData.personalInfo;
    }
  });
  bind(elements.personalStatement, 'personalStatement');
  bind(elements.workExperience, 'workExperience');
  bind(elements.education, 'education');
  bind(elements.campusExperience, 'campusExperience');
  bind(elements.skills, 'skills');
  bind(elements.additionalInfo, 'additionalInfo');

  elements.previewBtn.addEventListener('click', showFullscreenPreview);
  elements.downloadPdfBtn.addEventListener('click', downloadAsPDF);
  if (elements.downloadPngBtn) elements.downloadPngBtn.addEventListener('click', downloadAsPNG);
  elements.uploadResumeBtn.addEventListener('click', () => elements.resumeUpload.click());
  elements.resumeUpload.addEventListener('change', handleFileUpload);
  elements.photoUpload.addEventListener('change', handlePhotoUpload);
  elements.resetBtn.addEventListener('click', resetForm);
  elements.loadExampleBtn.addEventListener('click', loadExampleData);

  if (elements.fontFamilySelect) elements.fontFamilySelect.addEventListener('change', () => {
    currentState.typography.fontFamily = elements.fontFamilySelect.value;
    applyTypographyStyles(); updateResumePreview();
  });
  if (elements.fontSizeSelect) elements.fontSizeSelect.addEventListener('change', () => {
    const m = { small: 0.8, medium: 1, large: 1.2, 'x-large': 1.4 };
    currentState.typography.fontSizeMultiplier = m[elements.fontSizeSelect.value] || 1;
    updateFontSizeHint(); applyTypographyStyles(); updateResumePreview();
  });
  if (elements.lineHeightSelect) elements.lineHeightSelect.addEventListener('change', () => {
    currentState.typography.lineHeight = parseFloat(elements.lineHeightSelect.value);
    applyTypographyStyles(); updateResumePreview();
  });
  if (elements.resetTypographyBtn) elements.resetTypographyBtn.addEventListener('click', resetTypography);

  // 版式控制
  if (elements.themeSelect) elements.themeSelect.addEventListener('change', () => {
    currentState.layout.theme = elements.themeSelect.value;
    updateResumePreview();
    showNotification(`已切换主题：${resumeThemes[currentState.layout.theme].name}`, 'success');
  });
  if (elements.twoColumnCheck) elements.twoColumnCheck.addEventListener('change', () => {
    currentState.layout.twoColumn = elements.twoColumnCheck.checked;
    updateResumePreview();
    showNotification(currentState.layout.twoColumn ? '已切换为双栏版式' : '已切换为单栏版式', 'success');
  });
  if (elements.skillModeSelect) elements.skillModeSelect.addEventListener('change', () => {
    currentState.layout.skillMode = elements.skillModeSelect.value;
    updateResumePreview();
    showNotification(currentState.layout.skillMode === 'wordcloud' ? '技能已切换为词云展示' : '技能已切换为标签展示', 'success');
  });

  // 词云编辑面板
  if (elements.cloudEditBtn) elements.cloudEditBtn.addEventListener('click', () => {
    renderCloudEditor();
    elements.cloudEditorModal.style.display = 'flex';
  });
  if (elements.closeCloudEditor) elements.closeCloudEditor.addEventListener('click', () => { elements.cloudEditorModal.style.display = 'none'; });
  if (elements.cloudEditorModal) elements.cloudEditorModal.addEventListener('click', e => { if (e.target === elements.cloudEditorModal) elements.cloudEditorModal.style.display = 'none'; });
  if (elements.addCloudWordBtn) elements.addCloudWordBtn.addEventListener('click', () => {
    const v = elements.cloudWordInput ? elements.cloudWordInput.value : '';
    addCloudWord(v);
    if (elements.cloudWordInput) elements.cloudWordInput.value = '';
    renderCloudEditor();
  });
  if (elements.cloudWordInput) elements.cloudWordInput.addEventListener('keydown', e => {
    if (e.key === 'Enter') {
      addCloudWord(elements.cloudWordInput.value);
      elements.cloudWordInput.value = '';
      renderCloudEditor();
    }
  });
  if (elements.resetCloudLayoutBtn) elements.resetCloudLayoutBtn.addEventListener('click', () => {
    resetCloudLayout();
    renderCloudEditor();
  });

  // 缩放
  elements.zoomInBtn.addEventListener('click', () => { if (currentState.zoomLevel < 0.7) { currentState.zoomLevel += 0.05; updateZoom(); } });
  elements.zoomOutBtn.addEventListener('click', () => { if (currentState.zoomLevel > 0.2) { currentState.zoomLevel -= 0.05; updateZoom(); } });
  elements.fullscreenBtn.addEventListener('click', showFullscreenPreview);

  // 模态框
  elements.closeModal.addEventListener('click', () => { elements.previewModal.style.display = 'none'; });
  elements.previewModal.addEventListener('click', e => { if (e.target === elements.previewModal) elements.previewModal.style.display = 'none'; });

  if (elements.closeSectionManager) elements.closeSectionManager.addEventListener('click', () => { elements.sectionManagerModal.style.display = 'none'; });
  if (elements.sectionManagerModal) elements.sectionManagerModal.addEventListener('click', e => { if (e.target === elements.sectionManagerModal) elements.sectionManagerModal.style.display = 'none'; });
  if (elements.sectionManagerBtn) elements.sectionManagerBtn.addEventListener('click', () => { updateSectionManagerUI(); elements.sectionManagerModal.style.display = 'flex'; });

  if (elements.closeHistory) elements.closeHistory.addEventListener('click', () => { elements.historyModal.style.display = 'none'; });
  if (elements.historyModal) elements.historyModal.addEventListener('click', e => { if (e.target === elements.historyModal) elements.historyModal.style.display = 'none'; });
  if (elements.historyBtn) elements.historyBtn.addEventListener('click', () => { renderHistoryList(); elements.historyModal.style.display = 'flex'; });
  if (elements.exportHistoryBtn) elements.exportHistoryBtn.addEventListener('click', exportHistoryJson);
  if (elements.importHistoryBtn) elements.importHistoryBtn.addEventListener('click', () => elements.importHistoryInput.click());
  if (elements.importHistoryInput) elements.importHistoryInput.addEventListener('change', e => {
    if (e.target.files[0]) importHistoryJson(e.target.files[0]);
    e.target.value = '';
  });
  if (elements.clearHistoryBtn) elements.clearHistoryBtn.addEventListener('click', clearHistory);

  // JSON 导出/导入
  if (elements.exportJsonBtn) elements.exportJsonBtn.addEventListener('click', () => exportJson(elements.includePhotoCheck ? elements.includePhotoCheck.checked : false));
  if (elements.importJsonBtn) elements.importJsonBtn.addEventListener('click', () => elements.importJsonInput.click());
  if (elements.importJsonInput) elements.importJsonInput.addEventListener('change', e => {
    if (e.target.files[0]) loadResumeDataFromFile(e.target.files[0]);
    e.target.value = '';
  });

  // 键盘快捷键
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (elements.previewModal.style.display === 'flex') elements.previewModal.style.display = 'none';
      if (elements.historyModal && elements.historyModal.style.display === 'flex') elements.historyModal.style.display = 'none';
      if (elements.sectionManagerModal && elements.sectionManagerModal.style.display === 'flex') elements.sectionManagerModal.style.display = 'none';
      if (elements.cloudEditorModal && elements.cloudEditorModal.style.display === 'flex') elements.cloudEditorModal.style.display = 'none';
      closeIconPicker();   // 图标选择器也可用 Esc 关闭
    }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'p') { e.preventDefault(); downloadAsPDF(); }
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's') { e.preventDefault(); saveResumeData(); }
  });

  if (elements.addCustomSectionBtn) elements.addCustomSectionBtn.addEventListener('click', addCustomSection);
  if (elements.saveButton) elements.saveButton.addEventListener('click', saveResumeData);
  if (elements.loadButton) elements.loadButton.addEventListener('click', () => elements.loadInput.click());
  if (elements.loadInput) elements.loadInput.addEventListener('change', e => {
    if (e.target.files[0]) loadResumeDataFromFile(e.target.files[0]);
    e.target.value = '';
  });
}

/* ---------------- 启动 ---------------- */
document.addEventListener('DOMContentLoaded', initApp);

/* 通知/动画样式 */
const animationStyles = document.createElement('style');
animationStyles.textContent = `
  @keyframes slideOut { from { transform: translateX(0); opacity: 1; } to { transform: translateX(100%); opacity: 0; } }
`;
document.head.appendChild(animationStyles);
