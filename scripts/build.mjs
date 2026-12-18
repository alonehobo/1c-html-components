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
${read('tree.css')}${read('form.css')}</style></head>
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
