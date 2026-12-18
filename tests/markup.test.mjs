import test from 'node:test';
import assert from 'node:assert/strict';
import '../src/markup.js';

const { parse, escape } = globalThis.HtmlMarkup;
const text = (runs) => runs.map((run) => run.text).join('');

test('styles nest and close by name or by </>', () => {
    const runs = parse('Итого <b>10 <color #008000>руб</></b> всё');
    assert.deepEqual(runs.map((r) => [r.text, r.bold, r.color]),
        [['Итого ', false, ''], ['10 ', true, ''], ['руб', true, '#008000'], [' всё', false, '']]);
});

test('a link carries its reference', () => {
    assert.deepEqual(parse('<link doc 1>Заказ</>').map((r) => [r.text, r.link]), [['Заказ', 'doc 1']]);
});

test('text that is not a tag stays text', () => {
    for (const s of ['a < b > c', '<script>alert(1)</script>', '<img src=x onerror=1>', '<b'])
        assert.equal(text(parse(s)), s);
});

test('escaped text comes back whole', () => {
    for (const s of ['<b>x</b>', '<<a>>', '</>', '<link 1>', '>>>']) {
        const runs = parse('<b>' + escape(s) + '</>');
        assert.equal(text(runs), s);
        assert.ok(runs.every((r) => r.bold && r.link === null));
    }
});

test('a colour that is not a colour is dropped', () => {
    assert.equal(parse('<color red;background:url(x)>a</>')[0].color, '');
});

test('theme colours become variables', () => {
    assert.equal(parse('<color Good>a</>')[0].color, 'var(--tx-good)');
});
