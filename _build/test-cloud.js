/* 简历 v2.6 词云（内嵌+云状+逐词编辑）回归测试（jsdom） */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = 'D:/XML/skill/resume_skill';
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;

// canvas 桩：measureText 提供宽度
window.HTMLCanvasElement.prototype.getContext = function () {
  return {
    clearRect() {}, fillRect() {}, fillText() {},
    measureText: t => ({ width: String(t).length * 9 }),
    set fillStyle(v) {}, get fillStyle() { return ''; },
    set font(v) {}, get font() { return ''; },
    set textAlign(v) {}, get textAlign() { return ''; }
  };
};
window.HTMLCanvasElement.prototype.getBoundingClientRect = () => ({ left: 0, top: 0, width: 300, height: 170 });
window.HTMLCanvasElement.prototype.setPointerCapture = function () {};
window.requestAnimationFrame = fn => { fn(); return 1; };
window.confirm = () => true;
window.URL.createObjectURL = () => 'blob:t';
window.URL.revokeObjectURL = () => {};
window.Image = class { set src(v) { this.naturalWidth = 96; this.naturalHeight = 96; if (this.onload) this.onload(); } };
window.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
window.PointerEvent = window.MouseEvent;

const scriptEl = window.document.createElement('script');
scriptEl.textContent = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
window.document.head.appendChild(scriptEl);

const testBody = `
const { document } = window;
document.dispatchEvent(new window.Event('DOMContentLoaded'));
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond) { if (cond) { pass++; console.log('  ✅ ' + name); } else { fail++; console.log('  ❌ ' + name); } }
window.__testPromise = (async () => {
  // 1. 切到词云式：内嵌渲染、无弹窗
  currentState.layout.skillMode = 'wordcloud';
  updateResumePreview();
  await sleep(20);
  const canvas = document.querySelector('#resume-content .skill-wordcloud-canvas');
  check('词云 canvas 内嵌于简历页面', !!canvas);
  check('canvas 尺寸已设置 (w>0)', canvas && canvas.width > 0 && canvas.height > 0);
  check('无独立弹窗（无 .icon-picker 等浮层）', !document.querySelector('.icon-picker'));

  // 2. 词表与技能文本同步
  const words = getSkillCloud().words;
  check('词表数量与技能一致', words.length === skillTokens(currentState.resumeData.skills).length);
  check('命中区已生成', cloudHitMap.length === words.length);

  // 3. 手动编辑一个词（字号/颜色/字体/位置）→ 重新同步后保留
  const w0 = words[0];
  w0.size = 20; w0.color = '#ff0000'; w0.font = "'SimHei','黑体',sans-serif"; w0.x = 0.5; w0.y = 0.5;
  syncSkillCloudFromText(currentState.resumeData.skills);
  const after = getSkillCloud().words.find(w => w.text === w0.text);
  check('手动字号保留', after && after.size === 20);
  check('手动颜色保留', after && after.color === '#ff0000');
  check('手动字体保留', after && after.font === "'SimHei','黑体',sans-serif");
  check('手动位置保留', after && after.x === 0.5 && after.y === 0.5);

  // 4. 渲染不报错（手动+自动混合）
  updateResumePreview();
  await sleep(20);
  check('混合渲染后命中区存在', cloudHitMap.length > 0);

  // 5. 编辑面板
  renderCloudEditor();
  check('面板行数与词数一致', document.querySelectorAll('.cw-row').length === words.length);
  // 改字号
  const row = document.querySelector('.cw-row');
  const sizeSel = row.querySelector('.cw-size');
  sizeSel.value = '24';
  sizeSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(10);
  check('面板改字号生效', getSkillCloud().words[0].size === 24);

  // 6. 增词 / 删词（同步技能文本）
  addCloudWord('Python');
  await sleep(10);
  check('增词后技能文本含 Python', currentState.resumeData.skills.indexOf('Python') >= 0);
  check('增词后词表含 Python', getSkillCloud().words.some(w => w.text === 'Python'));
  removeCloudWord('Python');
  await sleep(10);
  check('删词后技能文本不再含 Python', currentState.resumeData.skills.indexOf('Python') < 0);

  // 7. 重置布局
  resetCloudLayout();
  await sleep(10);
  check('重置后所有词位置为自动', getSkillCloud().words.every(w => w.x === null && w.y === null));

  // 8. 拖拽交互绑定不报错（pointer 事件派发）
  updateResumePreview();
  await sleep(20);
  const c = document.querySelector('#resume-content .skill-wordcloud-canvas');
  let dragOk = true;
  try {
    c.dispatchEvent(new window.PointerEvent('pointerdown', { clientX: 150, clientY: 85, bubbles: true, pointerId: 1 }));
    c.dispatchEvent(new window.PointerEvent('pointermove', { clientX: 160, clientY: 90, bubbles: true, pointerId: 1 }));
    c.dispatchEvent(new window.PointerEvent('pointerup', { clientX: 160, clientY: 90, bubbles: true, pointerId: 1 }));
  } catch (e) { dragOk = false; console.log('drag err', e.message); }
  check('拖拽交互无异常', dragOk);

  // 9. 兼容性：标签式仍正常 / 双栏 / 区块样式
  currentState.layout.skillMode = 'tags';
  updateResumePreview();
  await sleep(20);
  check('标签式仍有技能标签', document.querySelectorAll('#resume-content .skill-tag').length > 0);
  currentState.layout.skillMode = 'both';
  updateResumePreview();
  await sleep(20);
  check('both 模式：标签+词云同时', document.querySelectorAll('#resume-content .skill-tag').length > 0 && !!document.querySelector('#resume-content .skill-wordcloud-canvas'));

  // 10. JSON 往返保留 skillCloud
  currentState.layout.skillMode = 'wordcloud';
  getSkillCloud().words[0].size = 18;
  const json = JSON.parse(JSON.stringify(buildExportData(true)));
  check('JSON 导出含 skillCloud', json.resumeData.skillCloud && json.resumeData.skillCloud.words.length > 0);
  applyImportedData(json);
  await sleep(20);
  check('导入后词云配置保留（字号18）', getSkillCloud().words[0].size === 18);

  console.log('\\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
  window.__testFail = fail;
})();
`;
window.eval(testBody);
window.__testPromise.then(() => process.exit(window.__testFail ? 1 : 0)).catch(e => { console.error('测试异常:', e && e.stack || e); process.exit(2); });
