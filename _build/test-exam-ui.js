/* test_format 前端交互回归测试（jsdom + mock fetch；测试体与 app.js 共享全局作用域） */
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');

const ROOT = 'D:/XML/skill/test_format/server/public';
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
html = html.replace(/<script[^>]*src=[^>]*><\/script>/g, '');

const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;

window.URL.createObjectURL = () => 'blob:test';
window.URL.revokeObjectURL = () => {};
window.confirm = () => true;

const upData = {
  success: true,
  data: {
    fileName: '测试.txt', filePath: null, uploadName: null, format: 'text',
    paragraphs: [
      { text: '考试时间：90分钟', tag: 'meta', imgRefs: [], imgDims: null },
      { text: '1. 地球自转周期（　）', tag: 'q-mc', imgRefs: [], imgDims: null },
      { text: 'A. 一年', tag: 'option', imgRefs: [], imgDims: null },
      { text: 'B. 一天', tag: 'option', imgRefs: [], imgDims: null },
      { text: '2. 简述自转意义。', tag: 'q-nc', imgRefs: [], imgDims: null },
      { text: '（1）分析成因。（6分）', tag: 'subq', imgRefs: [], imgDims: null },
      { text: '参考答案：', tag: 'answer', imgRefs: [], imgDims: null },
      { text: '1. B', tag: 'answer', imgRefs: [], imgDims: null }
    ],
    structure: { header: [], sections: [], questions: [], materials: [], answerSection: null },
    imageCount: 0, imageNames: []
  }
};
window.fetch = async (url, opts) => {
  const u = typeof url === 'string' ? url : url.url;
  if (u.indexOf('/api/templates') >= 0) return { ok: true, json: async () => ({ success: true, templates: [] }) };
  if (u.indexOf('/api/upload') >= 0) return { ok: true, json: async () => upData };
  if (u.indexOf('/api/preview') >= 0) return { ok: true, json: async () => ({ success: true, html: '<div class="pv-page">PREVIEW-OK</div>' }) };
  if (u.indexOf('/api/format') >= 0) return { ok: true, blob: async () => new window.Blob(['fake']), json: async () => ({ success: true }) };
  return { ok: true, json: async () => ({ success: true }) };
};

const scriptEl = window.document.createElement('script');
scriptEl.textContent = fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8');
window.document.head.appendChild(scriptEl);

window.upData = upData;   // 供测试体访问

const testBody = `
const { document } = window;
const sleep = ms => new Promise(r => setTimeout(r, ms));
let pass = 0, fail = 0;
function check(name, cond) {
  if (cond) { pass++; console.log('  ✅ ' + name); }
  else { fail++; console.log('  ❌ ' + name); }
}
window.__testPromise = (async () => {
  // 1. app.js 顶层执行无异常
  check('app.js 加载成功（renderEdited 可用）', typeof renderEdited === 'function');

  // 2. 模拟上传解析
  onParsed(upData.data);
  await sleep(20);

  // 3. 编辑内容标签（按钮路径）
  [...document.querySelectorAll('.tab')].find(t => t.dataset.tab === 'edit').click();
  await sleep(10);
  check('编辑内容按标签分组渲染', !!document.querySelector('.edit-group'));
  check('分组含“选择题”组', [...document.querySelectorAll('.edit-group-badge')].some(b => b.textContent === '选择题'));
  const before = state.edited.length;

  // 4. 切分（点击按钮）：给第 4 段加多行后点其"切分"按钮
  state.edited[4].text = '2. 简述自转意义。\\n要点一\\n要点二';
  renderEdited();
  await sleep(10);
  const splitBtn = document.querySelector('.edit-split[data-i="4"]');
  splitBtn.click();
  await sleep(10);
  check('切分按钮生效（段数增加）', state.edited.length > before);
  const afterSplit = state.edited.length;

  // 5. 合并（点击按钮）：点第 5 段"合并"按钮
  const mergeBtn = document.querySelector('.edit-merge[data-i="5"]');
  mergeBtn.click();
  await sleep(10);
  check('合并按钮生效（段数减少）', state.edited.length === afterSplit - 1);

  // 6. 新建标签（按钮路径）
  document.querySelector('#customTagInput2').value = '加分点';
  document.querySelector('#addCustomTagBtn2').click();
  await sleep(10);
  const opts = [...document.querySelectorAll('.edit-tag')][0].querySelectorAll('option');
  check('新建标签按钮生效（下拉含加分点）', [...opts].some(o => o.value === '加分点'));

  // 7. 改标签（下拉 change）
  const sel = document.querySelector('.edit-tag');
  const idx = parseInt(sel.dataset.i, 10);
  sel.value = '加分点';
  sel.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(10);
  check('改标签生效', state.edited[idx].tag === '加分点');

  // 8. 应用标签到正文（按钮路径）：把一条正文保留为 body，其余改掉
  state.edited.forEach((it, i) => { it.tag = (i === 0 ? 'body' : it.tag); });
  state.edited[0].tag = 'body';
  renderEdited();
  await sleep(10);
  document.querySelector('#newTagSelect2').value = '加分点';
  document.querySelector('#applyNewTagBtn2').click();
  await sleep(10);
  check('应用标签到正文生效', state.edited[0].tag === '加分点');

  // 9. 排版预览（按钮路径 + srcdoc 修复）
  [...document.querySelectorAll('.tab')].find(t => t.dataset.tab === 'preview').click();
  await sleep(30);
  const iframe = document.querySelector('.preview-iframe');
  check('排版预览 iframe 生成', !!iframe);
  const srcdoc = iframe ? (iframe.getAttribute('srcdoc') || '') : '';
  check('srcdoc 完整含 PREVIEW-OK（引号转义修复）', srcdoc.indexOf('PREVIEW-OK') >= 0);
  check('srcdoc 含完整 meta 标签（未被截断）', srcdoc.indexOf('<meta charset="utf-8">') >= 0);

  // 10. 无残留：重复打开编辑标签不报错
  [...document.querySelectorAll('.tab')].find(t => t.dataset.tab === 'edit').click();
  await sleep(10);
  check('重复进入编辑标签正常', !!document.querySelector('.edit-group'));

  console.log('\\n结果: ' + pass + ' 通过, ' + fail + ' 失败');
  window.__testFail = fail;
})();
`;

window.eval(testBody);
window.__testPromise.then(() => process.exit(window.__testFail ? 1 : 0)).catch(e => { console.error('测试异常:', e && e.stack || e); process.exit(2); });
