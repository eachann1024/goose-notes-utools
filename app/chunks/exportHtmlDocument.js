const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["./exportHtmlCss.vite.js","./vendor-blocknote.js","./rolldown-runtime.js","./vendor-react.js","./vendor-prosemirror.js","../assets/vendor-blocknote.css","./vendor-markdown~exportHtmlCss.vite.js","./vendor-katex~exportHtmlCss.vite~katex.min.js"])))=>i.map(i=>d[i]);
import{kt as e}from"./vendor-blocknote.js";import"./blocknoteSerializer.js";import{i as t,n,t as r}from"./vendor~export~anthropic-messages~openai-responses~openai-completions.js";n();function i(e){let n=e.replace(/[/\\][^/\\]+$/,``);return t(e,`utf8`).replace(/@import\s+"([^"]+)";\s*/g,(e,r)=>`${t(r.startsWith(`./`)?`${n}/${r.slice(2)}`:`${n}/${r}`,`utf8`)}\n`)}var a=`
:root {
  color-scheme: light;
  --editor-font-size: 16px;
  --editor-scale: 1;
  --editor-module-sm-font-size: 14px;
  --font-default: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Segoe UI",
    "Helvetica Neue", Arial, "HarmonyOS Sans SC", "PingFang SC",
    "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC", sans-serif;
  --font-mono: ui-monospace, "DM Mono", Menlo, Consolas, "HarmonyOS Sans SC",
    "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", "Noto Sans SC",
    monospace;
  --foreground: 0 0% 12%;
  --muted: 60 2% 96%;
  --muted-foreground: 0 0% 43%;
  --border: 0 0% 86%;
  --goose-interactive-selected: #e0e7ff;
  --goose-interactive-selected-fg: #4f46e5;
  --goose-callout-accent: #6366f1;
  --goose-callout-bg: #f7f6f3;
  --goose-callout-border: #e9e9e7;
  --goose-block-subtle-bg: #f3f2f1;
  --goose-block-subtle-border: #e8e7e5;
  --goose-inline-code-bg: #eef2ff;
  --goose-inline-code-fg: #4f46e5;
  --goose-editor-highlight-gray-text: #9b9a97;
  --goose-editor-highlight-gray-bg: #ebeced;
  --goose-editor-highlight-brown-text: #64473a;
  --goose-editor-highlight-brown-bg: #e9e5e3;
  --goose-editor-highlight-red-text: #e03e3e;
  --goose-editor-highlight-red-bg: #fbe4e4;
  --goose-editor-highlight-orange-text: #d9730d;
  --goose-editor-highlight-orange-bg: #f6e9d9;
  --goose-editor-highlight-yellow-text: #dfab01;
  --goose-editor-highlight-yellow-bg: #fbf3db;
  --goose-editor-highlight-green-text: #4d6461;
  --goose-editor-highlight-green-bg: #ddedea;
  --goose-editor-highlight-blue-text: #0b6e99;
  --goose-editor-highlight-blue-bg: #ddebf1;
  --goose-editor-highlight-purple-text: #6940a5;
  --goose-editor-highlight-purple-bg: #eae4f2;
  --goose-editor-highlight-pink-text: #ad1a72;
  --goose-editor-highlight-pink-bg: #f4dfeb;
}
.bn-root {
  --bn-colors-highlights-gray-text: var(--goose-editor-highlight-gray-text);
  --bn-colors-highlights-gray-background: var(--goose-editor-highlight-gray-bg);
  --bn-colors-highlights-brown-text: var(--goose-editor-highlight-brown-text);
  --bn-colors-highlights-brown-background: var(--goose-editor-highlight-brown-bg);
  --bn-colors-highlights-red-text: var(--goose-editor-highlight-red-text);
  --bn-colors-highlights-red-background: var(--goose-editor-highlight-red-bg);
  --bn-colors-highlights-orange-text: var(--goose-editor-highlight-orange-text);
  --bn-colors-highlights-orange-background: var(--goose-editor-highlight-orange-bg);
  --bn-colors-highlights-yellow-text: var(--goose-editor-highlight-yellow-text);
  --bn-colors-highlights-yellow-background: var(--goose-editor-highlight-yellow-bg);
  --bn-colors-highlights-green-text: var(--goose-editor-highlight-green-text);
  --bn-colors-highlights-green-background: var(--goose-editor-highlight-green-bg);
  --bn-colors-highlights-blue-text: var(--goose-editor-highlight-blue-text);
  --bn-colors-highlights-blue-background: var(--goose-editor-highlight-blue-bg);
  --bn-colors-highlights-purple-text: var(--goose-editor-highlight-purple-text);
  --bn-colors-highlights-purple-background: var(--goose-editor-highlight-purple-bg);
  --bn-colors-highlights-pink-text: var(--goose-editor-highlight-pink-text);
  --bn-colors-highlights-pink-background: var(--goose-editor-highlight-pink-bg);
}
.bn-default-styles,
.bn-editor {
  font-family: var(--font-default);
  font-size: var(--editor-font-size);
}
`,o=`
[data-callout="true"],
.workspace-editor-surface [data-callout="true"] {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  width: 100%;
  box-sizing: border-box;
  border-radius: 0.5rem;
  border: 1px solid var(--goose-callout-border);
  background: var(--goose-callout-bg);
  padding: 0.5rem 0.75rem;
  font-size: var(--editor-module-sm-font-size);
  line-height: 1.5;
}
[data-callout="true"] .callout-content {
  min-width: 0;
  flex: 1;
}
[data-callout="true"] button,
[data-callout="true"] button[data-callout-icon-trigger],
[data-callout="true"] .callout-icon-slot {
  appearance: none;
  -webkit-appearance: none;
  border: 0;
  outline: 0;
  box-shadow: none;
  background: transparent;
  padding: 0;
  margin: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  width: 1.5em;
  height: 1.5em;
  min-width: 1.5em;
  min-height: 1.5em;
  line-height: 0;
  color: inherit;
  flex-shrink: 0;
}
[data-callout="true"] svg,
[data-callout="true"] .lucide {
  display: block;
  width: 1em;
  height: 1em;
  overflow: visible;
  stroke-width: 1.75;
}
.goose-file-block-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 10px 14px;
  border-radius: 6px;
  background-color: #f3f2f1;
  border: 1px solid #e8e7e5;
  width: 100%;
  box-sizing: border-box;
}
.goose-file-block-info {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  flex: 1;
  color: #1f2329;
}
.goose-video-block-shell {
  display: block;
  max-width: 100%;
}
.goose-video-player__video,
.goose-video-block-shell video,
.bn-visual-media {
  display: block;
  max-width: 100%;
  height: auto;
}
.workspace-editor-surface
  .bn-block-content[data-content-type="checkListItem"]
  > div
  > input {
  border: 0.09em solid #57606a;
}
.workspace-editor-surface
  .bn-block-content[data-content-type="checkListItem"][data-checked="true"]
  .bn-inline-content {
  color: #57606a;
}
`,s=[`node_modules/@blocknote/react/dist/style.css`,`node_modules/highlight.js/styles/github.min.css`,`node_modules/katex/dist/katex.min.css`,`src/pages/workspace/styles/block-background.css`,`src/pages/workspace/styles/editor-base.css`];function c(){try{return r(s[0])?s.map(e=>{if(e.endsWith(`editor-base.css`))return i(e);let n=t(e,`utf8`);return e.endsWith(`katex.min.css`)?n.replace(/@font-face\s*\{[^}]*\}/g,``):n}).join(`
`):null}catch{return null}}function l(e){return[a,e,o].join(`
`)}async function u(){let t=Object.assign({"./exportHtmlCss.vite.ts":()=>e(()=>import(`./exportHtmlCss.vite.js`),__vite__mapDeps([0,1,2,3,4,5,6,7]),import.meta.url)})[`./exportHtmlCss.vite.ts`];if(!t)throw Error(`导出样式未打包`);return(await t()).EXPORT_VENDOR_CSS}async function d(){return l(c()||await u())}function f(e){return e.replace(/[^{};]+:[^;{}]*hsl\(\s*var\([^;{}]*;/g,``).replace(/hsl\(\s*var\([^)]*\)\s*\/\s*[^)]+\)/g,`transparent`).replace(/hsl\(\s*var\([^)]*\)\)/g,`#1f2329`)}function p(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`)}function m(e){return`<div class="workspace-editor-surface">
<div class="bn-container bn-mantine">
<div class="bn-root" data-color-scheme="light">
<div class="ProseMirror bn-editor bn-default-styles">
${e}
</div>
</div>
</div>
</div>`}var h=`
html { color-scheme: light; }
body {
  font-family: var(--font-default);
  max-width: 820px;
  margin: 0 auto;
  padding: 2rem;
  line-height: 1.65;
  color: #1f2329;
  background: #ffffff;
}
#export-content > h1 {
  font-size: 2em;
  line-height: 1.3;
  margin: 0 0 0.8em;
  scroll-margin-top: 1.5rem;
}
img, video { max-width: 100%; height: auto; }
.katex-display { overflow-x: auto; overflow-y: hidden; }
.export-toc { position: fixed; z-index: 1; top: 1rem; left: 1rem; width: min(17rem, calc(100vw - 2rem)); max-height: calc(100vh - 2rem); overflow: auto; box-sizing: border-box; padding: 0.45rem; border: 1px solid #d8dee4; border-radius: 8px; background: #ffffff; box-shadow: 0 8px 24px rgba(31, 35, 40, 0.12); font-size: 0.875rem; }
.export-toc__header { display: flex; align-items: center; justify-content: space-between; gap: 0.5rem; }
.export-toc__title { margin: 0; color: #1f2329; font-size: 0.875rem; font-weight: 600; }
.export-toc__toggle { appearance: none; border: 0; border-radius: 5px; padding: 0.25rem 0.45rem; background: #f2f3f5; color: #1f2329; cursor: pointer; font: inherit; line-height: 1.25; }
.export-toc__toggle:hover { background: #e8eaed; }
.export-toc__list { margin: 0.4rem 0 0; padding: 0; list-style: none; }
.export-toc__item + .export-toc__item { margin-top: 0.15rem; }
.export-toc__link { display: block; overflow: hidden; padding: 0.18rem 0.35rem; border-radius: 4px; color: #57606a; text-decoration: none; text-overflow: ellipsis; white-space: nowrap; }
.export-toc__link:hover { background: #f2f3f5; color: #1f2329; }
.export-toc__item--h2 { padding-left: 0.75rem; }
.export-toc__item--h3 { padding-left: 1.5rem; }
.export-toc__item--h4 { padding-left: 2.25rem; }
.export-toc.is-collapsed { width: auto; overflow: visible; }
.export-toc.is-collapsed .export-toc__title, .export-toc.is-collapsed .export-toc__list { display: none; }
@media (max-width: 1100px) { .export-toc { position: static; width: 100%; max-height: none; margin: 0 0 1.5rem; } .export-toc.is-collapsed { width: fit-content; } }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
`;async function g(e,t,n=!0){let r=n?`<h1>${p(e)}</h1>\n`:``,i=await d();return`<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${p(e)}</title>

<style>
${i}
${h}
</style>
</head>
<body>
<nav class="export-toc" aria-label="文档目录">
  <div class="export-toc__header">
    <p class="export-toc__title">目录</p>
    <button class="export-toc__toggle" type="button" aria-expanded="true">收起</button>
  </div>
  <ol class="export-toc__list"></ol>
</nav>
<main id="export-content">
${r}${m(t)}
</main>
<script>
(() => {
  const toc = document.querySelector('.export-toc');
  const list = toc?.querySelector('.export-toc__list');
  const toggle = toc?.querySelector('.export-toc__toggle');
  const headings = document.querySelectorAll('#export-content h1, #export-content h2, #export-content h3, #export-content h4');
  const usedIds = new Set();
  const makeId = (text) => {
    const base = text.trim().toLowerCase().replace(/[^\\w\\u4e00-\\u9fff]+/g, '-').replace(/^-+|-+$/g, '') || 'section';
    let id = base;
    let suffix = 2;
    while (usedIds.has(id) || document.getElementById(id)) id = base + '-' + suffix++;
    return id;
  };
  headings.forEach((heading) => {
    const text = heading.textContent?.trim();
    if (!text || !list) return;
    const existingId = heading.id;
    const id = existingId && !usedIds.has(existingId) ? existingId : makeId(text);
    heading.id = id;
    usedIds.add(id);
    const item = document.createElement('li');
    item.className = 'export-toc__item export-toc__item--' + heading.tagName.toLowerCase();
    const link = document.createElement('a');
    link.className = 'export-toc__link';
    link.href = '#' + encodeURIComponent(id);
    link.textContent = text;
    item.append(link);
    list.append(item);
  });
  if (!list?.children.length) toc?.remove();
  toggle?.addEventListener('click', () => {
    const collapsed = toc?.classList.toggle('is-collapsed') ?? false;
    toggle.textContent = collapsed ? '目录' : '收起';
    toggle.setAttribute('aria-expanded', String(!collapsed));
  });
})();
<\/script>

</body>
</html>`}export{f as i,m as n,d as r,g as t};