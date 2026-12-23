// Component interaction tests in an isolated DOM, without a browser or external requests.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {createRequire} = require('node:module');
const project = process.cwd();
const requireProject = createRequire(path.join(project, 'package.json'));
const ts = requireProject('typescript');
const cache = new Map();
function load(relative) {
  const filename = path.resolve(project, relative);
  if (cache.has(filename)) return cache.get(filename);
  const exports = {}; cache.set(filename, exports);
  vm.runInThisContext('(function(exports, require){' + ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022},
  }).outputText + '\n})', {filename})(exports, name => name.startsWith('.') ? load(path.relative(project, path.resolve(path.dirname(filename), name + (path.extname(name) ? '' : '.ts')))) : requireProject(name));
  return exports;
}

const {archiveFinds} = load('lib/archive-finds.ts');
assert.equal(archiveFinds.length,18);
assert.equal(new Set(archiveFinds.map(i=>i.id)).size,18);
for(const item of archiveFinds){
 assert(fs.existsSync(path.join(project,'public',item.image)));
 for (const photo of item.additionalImages ?? []) assert(fs.existsSync(path.join(project,'public',photo.image)));
 for(const field of ['kind','date','alt','intro','credit','provenance']) for(const lang of ['en','de','fr','es']) assert(item[field][lang]);
 for(const spot of item.spots){
  const c=spot.crop; assert(c.x>=0&&c.y>=0&&c.width>0&&c.height>0&&c.x+c.width<=100&&c.y+c.height<=100);
 }
}
const {JSDOM}=requireProject('jsdom');
const dom=new JSDOM('<div id="root"></div>');
global.window=dom.window;global.document=dom.window.document;global.IS_REACT_ACT_ENVIRONMENT=true;
Object.defineProperty(global,'navigator',{value:window.navigator,configurable:true});
window.matchMedia=()=>({matches:false});
window.HTMLDialogElement.prototype.showModal=function(){this.open=true;};
window.HTMLDialogElement.prototype.close=function(){this.open=false;};
const React=requireProject('react');const {act}=React;
const root=requireProject('react-dom/client').createRoot(document.getElementById('root'));
const Viewer=load('components/ArchiveImageViewer.tsx').default;
const click=async(el)=>{assert(el);await act(async()=>el.dispatchEvent(new window.MouseEvent('click',{bubbles:true})));};
(async()=>{
 for(const item of archiveFinds){
  await act(async()=>root.render(React.createElement(Viewer,{item,lang:'de'})));
  assert.equal(document.querySelectorAll('.find-marker').length,item.spots.length);
  const selectedIndex = Math.min(1, item.spots.length - 1);
  await click(document.querySelectorAll('.find-marker')[selectedIndex]);
  assert.equal(document.querySelector('#find-detail-title').textContent,item.spots[selectedIndex].label.de);
  assert.equal(document.querySelectorAll('[aria-pressed="true"]').length,2);
  await click(document.querySelector('[aria-haspopup="dialog"]'));
  assert(document.querySelector('dialog').open);
  await click(document.querySelector('[aria-label="Vergrößern"]'));
  assert.equal(document.querySelector('.find-lightbox-scroll img').style.width,'150%');
  await click(document.querySelector('.find-lightbox-bar button'));
  assert(!document.querySelector('dialog').open);
 }
 await act(async()=>root.unmount());
 console.log('Archive: eighteen records, assets, translations, crop bounds, detail selection and dialog zoom passed.');
})().catch(err=>{console.error(err);process.exit(1);});
