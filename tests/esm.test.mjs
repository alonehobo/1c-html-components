import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

// dist/esm is built by `npm test` itself (pretest).
const pkg = JSON.parse(fs.readFileSync(new URL('../package.json', import.meta.url), 'utf8'));

test('the modules export the components and leave no globals', async () => {
    const lib = await import('../dist/esm/index.js');
    assert.deepEqual(Object.keys(lib).sort(), ['HtmlForm', 'HtmlMarkup', 'HtmlTree', 'createForm', 'createTree']);
    assert.equal(typeof lib.HtmlTree.create, 'function');
    assert.equal(lib.HtmlForm.readDate('18.12.2026'), '2026-12-18');
    assert.deepEqual(lib.HtmlMarkup.parse('<b>x</>').map((run) => [run.text, run.bold]), [['x', true]]);
    for (const name of ['HtmlMarkup', 'HtmlTree', 'HtmlForm']) assert.equal(name in globalThis, false, name);
});

test('every path the package exports exists', () => {
    for (const [name, entry] of Object.entries(pkg.exports)) for (const file of Object.values(typeof entry === 'string' ? [entry] : entry))
        assert.ok(fs.existsSync(new URL('../' + file, import.meta.url)), name + ' -> ' + file);
});

test('the styles of the modules do not touch the page around them', () => {
    for (const name of ['tree.css', 'form.css']) {
        const css = fs.readFileSync(new URL('../dist/esm/' + name, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
        assert.equal(/(^|[},])\s*(html|body|:root|#ui-)/.test(css), false, name);
    }
});
