/* One self-contained page for an HTML document field. The host puts its JSON
 * (every "<" as \u003c) in place of %UI_OPTIONS%. Written to dist/ and, as the
 * text template, into the sources of the demo data processor. */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const home = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (name) => fs.readFileSync(path.join(home, 'src', name), 'utf8');
const page = `<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><title>HtmlUI</title>
<style>
${read('page.css')}${read('tree.css')}${read('form.css')}</style></head>
<body><div id="ui-host"></div><div id="ui-outbox"></div>
<script id="ui-options" type="application/json">%UI_OPTIONS%</script>
${['markup.js', 'tree.js', 'form.js', 'host-1c.js'].map((name) => `<script>\n${read(name)}</script>`).join('\n')}
</body></html>
`.replace(/\r\n/g, '\n');

fs.mkdirSync(path.join(home, 'dist'), { recursive: true });
fs.writeFileSync(path.join(home, 'dist', 'html-ui.html'), page);
const template = (name, text) => fs.writeFileSync(path.join(home, 'demo', 'src', 'КомпонентыHTML', 'Templates', name, 'Ext', 'Template.txt'),
    '\ufeff' + text.replace(/\r?\n/g, '\r\n'));
template('Страница', page);
template('ОписаниеФормы', fs.readFileSync(path.join(home, 'demo', 'form.json'), 'utf8'));
console.log(`html-ui.html: ${Buffer.byteLength(page)} bytes`);

/* ES modules from the same sources, for a page of one's own: each source gets
 * its exports in a local object instead of window, and nothing is global. */
const CALL = /\}\)\([^\n]*\);\s*$/;
const module = (name, imports, lib, call, exports) => {
    const source = read(name);
    if (!CALL.test(source)) throw new Error(`${name}: the closing call of the wrapper is not found`);
    return `/* Built from src/${name} by scripts/build.mjs. */\n${imports}const lib = ${lib};\n`
        + source.replace(CALL, `})(${call});\n`) + exports;
};
const esm = path.join(home, 'dist', 'esm');
fs.rmSync(esm, { recursive: true, force: true });
fs.mkdirSync(esm, { recursive: true });
const files = {
    'markup.js': module('markup.js', '', '{}', 'lib',
        'export const HtmlMarkup = lib.HtmlMarkup;\n'),
    'tree.js': module('tree.js', "import { HtmlMarkup } from './markup.js';\n", '{ HtmlMarkup }', 'globalThis, lib',
        'export const HtmlTree = lib.HtmlTree;\nexport function createTree(host, options) { return HtmlTree.create(host, options); }\n'),
    'form.js': module('form.js', "import { HtmlMarkup } from './markup.js';\nimport { HtmlTree } from './tree.js';\n",
        '{ HtmlMarkup, HtmlTree }', 'globalThis, lib',
        'export const HtmlForm = lib.HtmlForm;\nexport function createForm(host, options) { return HtmlForm.create(host, options); }\n'),
    'index.js': "export * from './markup.js';\nexport * from './tree.js';\nexport * from './form.js';\n",
    'tree.css': read('tree.css'),
    'form.css': read('tree.css') + read('form.css')
};
/* The types are written by hand; tests/types.test.mjs holds them against the sources. */
for (const name of fs.readdirSync(path.join(home, 'types'))) files[name] = fs.readFileSync(path.join(home, 'types', name), 'utf8');
for (const [name, text] of Object.entries(files)) fs.writeFileSync(path.join(esm, name), text.replace(/\r\n/g, '\n'));
console.log(`esm: ${Object.keys(files).join(', ')}`);
