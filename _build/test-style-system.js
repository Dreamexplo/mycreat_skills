/* 区块独立样式系统回归测试（jsdom） */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = 'D:/XML/skill/resume_skill';
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<script[^>]*src=[^>]*><\/script>/g, '');

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;

window.HTMLCanvasElement.prototype.getContext = function () {
  return { drawImage() {}, toDataURL() { return 'data:image/png;base64,STUB'; } };
};
window.requestAnimationFrame = fn => { fn(); return 1; };
window.confirm = () => true;
window.URL.createObjectURL = () => 'blob:test';
window.URL.revokeObjectURL = () => {};
window.Image = class { set src(v) { this._src = v; this.naturalWidth = 96; this.naturalHeight = 96; if (this.onload) this.onload(); } };

const scriptEl = window.document.createElement('script');
scriptEl.textContent = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
window.document.head.appendChild(scriptEl);

const testBody = `
const { document } = window;
document.dispatchEvent(new window.Event('DOMContentLoaded'));
const $ = s => document.querySelector(s);
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name); }
}
window.__testPromise = (async () => {
  // 0. 迁移：旧数据无 sectionStyles
  const d = { version: '2.3.1', layout: { theme: 'blue', sectionOrder: ['work'] }, resumeData: { customSections: [] } };
  normalizeLayout(d);
  check('旧数据迁移 sectionStyles={}', JSON.stringify(d.layout.sectionStyles) === '{}');

  // 1. 打开区块管理，点 work 的 Aa 样式按钮
  $('#section-manager-btn').click();
  document.querySelector('.sm-style-pick[data-id="work"]').click();
  await sleep(20);
  check('样式弹层打开', !!$('.style-picker'));

  // 2. 调整字号 1.15 + 分割线虚线 + 图标颜色红
  const sizeSel = $('[data-k="size"]');
  sizeSel.value = '1.15';
  sizeSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  const lineSel = $('[data-k="lineStyle"]');
  lineSel.value = 'dashed';
  lineSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  const iconColor = $('[data-k="iconColor"]');
  iconColor.value = '#ff0000';
  iconColor.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(10);
  const st = currentState.layout.sectionStyles.work;
  check('字号生效 size=1.15', st && st.size === 1.15);
  check('分割线生效 lineStyle=dashed', st && st.lineStyle === 'dashed');
  check('图标颜色生效 iconColor=#ff0000', st && st.iconColor === '#ff0000');
  check('未设置字段不写入（font 缺省）', st && !('font' in st));

  // 3. 渲染出的区块带内联样式变量
  updateResumePreview();
  const workSec = document.querySelector('#resume-content .resume-section');
  const attr = workSec.getAttribute('style') || '';
  check('区块渲染含 --sec-line-style', attr.indexOf('--sec-line-style:dashed') >= 0);
  check('区块渲染含 --sec-icon-color', attr.indexOf('--sec-icon-color:#ff0000') >= 0);
  check('区块渲染含字号倍率 var', attr.indexOf('--resume-font-size-multiplier:1.150') >= 0);

  // 4. 单字段重置（分割线颜色 → 继承）
  const spReset = document.querySelector('[data-k="lineColor"]');
  // 先设置 lineColor 再重置
  const lc = $('[data-k="lineColor"]');
  lc.value = '#00ff00';
  lc.dispatchEvent(new window.Event('input', { bubbles: true }));
  await sleep(5);
  check('lineColor 已写入', currentState.layout.sectionStyles.work.lineColor === '#00ff00');
  document.querySelector('.sp-reset[data-k="lineColor"]').click();
  await sleep(5);
  check('lineColor 重置后从样式移除', !('lineColor' in currentState.layout.sectionStyles.work));

  // 5. 全部重置 → {}
  document.querySelector('.sp-all-reset').click();
  await sleep(10);
  check('全部重置后 sectionStyles.work={}', JSON.stringify(currentState.layout.sectionStyles.work) === '{}');
  check('全部重置后面板关闭', !$('.style-picker'));

  // 6. 自定义区块也支持样式
  addCustomSection();
  const cid = currentState.resumeData.customSections[0].id;
  document.querySelector('.sm-style-pick[data-id="' + cid + '"]').click();
  await sleep(20);
  const fontSel = $('[data-k="font"]');
  fontSel.value = "'SimHei','黑体',sans-serif";
  fontSel.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(5);
  const sec = currentState.resumeData.customSections.find(s => s.id === cid);
  check('自定义区块 font 生效', sec.style && sec.style.font === "'SimHei','黑体',sans-serif");
  updateResumePreview();
  const csHtml = document.getElementById('resume-content').innerHTML;
  check('自定义区块渲染含 font 变量', csHtml.indexOf('--resume-font-family:') >= 0);

  // 7. Esc 关闭样式弹层
  document.querySelector('.sm-style-pick[data-id="' + cid + '"]').click();
  await sleep(20);
  document.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
  await sleep(5);
  check('Esc 关闭样式弹层', !$('.style-picker'));

  console.log('\\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
  window.__testFail = fail;
})();
`;

window.eval(testBody);
window.__testPromise.then(() => process.exit(window.__testFail ? 1 : 0)).catch(e => { console.error('测试异常:', e); process.exit(2); });
