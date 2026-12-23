import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import '../src/form.js';

const { readDate, readNumber, showDate } = globalThis.HtmlForm;

test('a date is read as a 1C field takes it', () => {
    assert.equal(readDate('18.12.2026'), '2026-12-18');
    assert.equal(readDate('1.3.27'), '2027-03-01');
    assert.equal(readDate('18122026'), '2026-12-18');
    assert.equal(readDate('5.7'), new Date().getFullYear() + '-07-05');
    assert.equal(readDate(' '), '');
    for (const bad of ['31.02.2026', '1.13.2026', '0.1.2026', 'завтра']) assert.equal(readDate(bad), undefined, bad);
});

test('an empty 1C date is shown as an empty field', () => {
    assert.equal(showDate('0001-01-01T00:00:00'), '');
    assert.equal(showDate('2026-12-18T10:20:30'), '18.12.2026');
});

test('a number is read with spaces and a comma', () => {
    assert.equal(readNumber('1 500,256', 2), 1500.26);
    assert.equal(readNumber('-0.5'), -0.5);
    assert.equal(readNumber(''), 0);
    for (const bad of ['12a', '1,2,3', '-']) assert.equal(readNumber(bad), undefined, bad);
});

/* The WebKit of the 1C client ignores these without a word: only a look at the live form tells. */
test('styles keep to what the 1C client knows', () => {
    for (const name of ['page.css', 'tree.css', 'form.css']) {
        const css = fs.readFileSync(new URL('../src/' + name, import.meta.url), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
        assert.deepEqual(css.match(/display:\s*contents|[\s;{](?:gap|row-gap|column-gap|inset):|:(?:is|has|where|focus-visible)\b/g), null, name);
        assert.equal((css.match(/: sticky/g) || []).length, (css.match(/: -webkit-sticky; position: sticky/g) || []).length, name);
    }
});
