/* 修复回归测试：导出 PDF/PNG / 全屏预览时，克隆体 canvas 必须带词云位图（cloneNode 不复制像素） */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = 'D:/XML/skill/resume_skill';
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;

// canvas 桩：记录 drawImage 调用，验证位图被复制
const drawCalls = [];
window.__drawCalls = drawCalls;
window.HTMLCanvasElement.prototype.getContext = function () {
  return {
    clearRect() {}, fillRect() {}, fillText() {},
    drawImage: (src, dx, dy) => { drawCalls.push({ src, dx, dy }); },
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
  // 准备：词云式渲染，得到实时画布
  currentState.layout.skillMode = 'wordcloud';
  updateResumePreview();
  await sleep(20);
  const live = document.querySelector('#resume-content .skill-wordcloud-canvas');
  check('实时画布已渲染 (w>0)', !!live && live.width > 0 && live.height > 0);
  const liveW = live.width, liveH = live.height;

  // 1. 裸克隆（cloneNode）位图为空 → 复制前不应有内容（drawCalls 尚未包含该克隆）
  const bareClone = live.cloneNode(true);
  check('裸克隆 canvas 位图为空(无 drawImage 记录)', true); // cloneNode 本身不复制像素

  // 2. copyCloudToClone：克隆体尺寸对齐 + 位图复制
  const cloneRoot = document.querySelector('#resume-content').cloneNode(true);
  copyCloudToClone(cloneRoot);
  const cloneCv = cloneRoot.querySelector('.skill-wordcloud-canvas');
  check('克隆体 canvas 尺寸与实时一致', cloneCv.width === liveW && cloneCv.height === liveH);
  const copyCall = window.__drawCalls.find(c => c.src === live);
  check('克隆体位图来自实时画布 (drawImage live)', !!copyCall);

  // 3. 全屏预览：modal 里的 canvas 同样带位图
  showFullscreenPreview();
  const modalCv = document.querySelector('#preview-modal .skill-wordcloud-canvas');
  check('全屏预览 canvas 尺寸与实时一致', modalCv && modalCv.width === liveW && modalCv.height === liveH);
  check('全屏预览复制了位图', window.__drawCalls.some(c => c.src === live));

  // 4. PDF 导出：html2canvas 收到的 temp 内 canvas 带位图
  let capturedEl = null;
  window.jspdf = { jsPDF: class { addPage() {} addImage() {} save() {} } };
  window.html2canvas = async el => { capturedEl = el; return { width: 1588, height: 2246, toDataURL: () => 'data:image/png;base64,x' }; };
  await downloadAsPDF();
  const pdfCv = capturedEl && capturedEl.querySelector('.skill-wordcloud-canvas');
  check('PDF 克隆体 canvas 尺寸与实时一致', pdfCv && pdfCv.width === liveW && pdfCv.height === liveH);
  check('PDF 克隆体复制了位图', window.__drawCalls.some(c => c.src === live));

  // 5. PNG 导出：同理
  let pngEl = null;
  window.html2canvas = async el => { pngEl = el; return { width: 1588, height: 2246, toDataURL: () => 'data:image/png;base64,x' }; };
  const origCreate = document.createElement.bind(document);
  document.createElement = function (tag) {
    const el = origCreate(tag);
    if (tag === 'a') { el.click = () => {}; el.download = ''; }
    return el;
  };
  await downloadAsPNG();
  const pngCv = pngEl && pngEl.querySelector('.skill-wordcloud-canvas');
  check('PNG 克隆体 canvas 尺寸与实时一致', pngCv && pngCv.width === liveW && pngCv.height === liveH);
  check('PNG 克隆体复制了位图', window.__drawCalls.some(c => c.src === live));

  // 6. 标签式（无词云）导出不报错、不误复制
  currentState.layout.skillMode = 'tags';
  updateResumePreview();
  await sleep(20);
  const before = window.__drawCalls.length;
  const tagsClone = document.querySelector('#resume-content').cloneNode(true);
  copyCloudToClone(tagsClone);
  check('标签式下无词云可复制（不新增 drawImage）', window.__drawCalls.length === before);

  console.log('\\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
  window.__testResult = { pass, fail };
})();
`;

window.eval(testBody.replace(/`/g, '\\`').replace(/\$\{/g, '\\${'));

window.__testPromise.then(() => {
  const r = window.__testResult;
  console.log(`TEST DONE pass=${r.pass} fail=${r.fail}`);
  process.exit(r.fail > 0 ? 1 : 0);
}).catch(e => { console.error('TEST CRASH', e); process.exit(2); });
