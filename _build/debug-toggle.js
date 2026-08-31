// 调试：personal-raw-toggle 点击监听
const fs = require('fs');
const path = require('path');
const { JSDOM } = require('jsdom');
const ROOT = 'D:/XML/skill/resume_skill';
let html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8').replace(/<script[^>]*src=[^>]*><\/script>/g, '');
const dom = new JSDOM(html, { runScripts: 'dangerously', url: 'http://localhost/' });
const { window } = dom;
window.HTMLCanvasElement.prototype.getContext = function () { return { drawImage() {}, toDataURL() { return 'data:image/png;base64,S'; } }; };
window.requestAnimationFrame = fn => { fn(); return 1; };
window.confirm = () => true;
window.URL.createObjectURL = () => 'blob:t';
window.URL.revokeObjectURL = () => {};
window.Image = class { set src(v) { this.naturalWidth = 96; this.naturalHeight = 96; if (this.onload) this.onload(); } };
window.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
const s = window.document.createElement('script');
s.textContent = fs.readFileSync(path.join(ROOT, 'script.js'), 'utf8');
window.document.head.appendChild(s);
window.eval(`
const { document } = window;
document.dispatchEvent(new window.Event('DOMContentLoaded'));
const toggle = document.getElementById('personal-raw-toggle');
const raw = document.getElementById('personal-info');
console.log('toggle存在:', !!toggle, ' textarea存在:', !!raw);
console.log('initApp是函数:', typeof initApp === 'function', ' setupEventListeners是函数:', typeof setupEventListeners === 'function');
console.log('当前display:', raw.style.display);
if (toggle) {
  toggle.click();
  console.log('点击后display:', raw.style.display);
}
`);
