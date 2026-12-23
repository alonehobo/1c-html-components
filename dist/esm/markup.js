/* Built from src/markup.js by scripts/build.mjs. */
const lib = {};
/* Formatted text of a cell, as a list of runs: {text, bold, italic, underline,
 * color, link}. Two sources: the short markup (parse) and the HTML that
 * ФорматированныйДокумент.ПолучитьHTML() gives (parseHtml). Neither ever puts
 * the source into the page as HTML: the tree writes runs as text.
 *
 * Markup: <b> <i> <u> <color #008000> <link id>, closed by </> (the last open
 * one) or by name. The colours good, bad and muted follow the theme. << and >> are literal brackets; anything that is not one of
 * these tags stays text, so "a < b" needs no escaping. */
(function (lib) {
'use strict';

var TOKEN = /<<|>>|<(\/?)(b|i|u|color|link)(?:\s+([^<>]*))?>|<\/>/gi;
var COLOR = /^(#[0-9a-f]{3}|#[0-9a-f]{6}|[a-z]{3,20}|rgba?\([\d\s.,%]+\))$/i;
var FLAG = { b: 'bold', i: 'italic', u: 'underline' };

function safeColor(value) {
    var color = String(value || '').trim();
    if (/^(good|bad|muted)$/i.test(color)) return 'var(--tx-' + color.toLowerCase() + ')';
    return COLOR.test(color) ? color : '';
}

function pushRun(runs, text, style) {
    if (!text) return;
    var last = runs[runs.length - 1];
    if (last && last.bold === style.bold && last.italic === style.italic && last.underline === style.underline
        && last.color === style.color && last.link === style.link) { last.text += text; return; }
    runs.push({ text: text, bold: style.bold, italic: style.italic, underline: style.underline,
        color: style.color, link: style.link });
}

function plain() { return { bold: false, italic: false, underline: false, color: '', link: null }; }

function parse(value) {
    var source = String(value == null ? '' : value), runs = [], open = [], pos = 0, match;
    function style() {
        var s = plain();
        open.forEach(function (tag) {
            if (FLAG[tag.name]) s[FLAG[tag.name]] = true;
            else if (tag.name === 'color') s.color = safeColor(tag.arg) || s.color;
            else s.link = tag.arg;
        });
        return s;
    }
    TOKEN.lastIndex = 0;
    while ((match = TOKEN.exec(source))) {
        pushRun(runs, source.slice(pos, match.index), style());
        pos = TOKEN.lastIndex;
        if (match[0] === '<<') pushRun(runs, '<', style());
        else if (match[0] === '>>') pushRun(runs, '>', style());
        else if (match[0] === '</>') open.pop();
        else if (match[1]) {
            for (var i = open.length - 1; i >= 0; i--)
                if (open[i].name === match[2].toLowerCase()) { open.splice(i, 1); break; }
        } else open.push({ name: match[2].toLowerCase(), arg: (match[3] || '').trim() });
    }
    pushRun(runs, source.slice(pos), style());
    return runs;
}

/* Text of the base put into markup: its brackets stay brackets. */
function escape(value) { return String(value == null ? '' : value).replace(/</g, '<<').replace(/>/g, '>>'); }

function parseHtml(value) {
    var body = new DOMParser().parseFromString(String(value == null ? '' : value), 'text/html').body, runs = [];
    (function walk(node, style) {
        for (var child = node.firstChild; child; child = child.nextSibling) {
            if (child.nodeType === 3) { pushRun(runs, child.nodeValue.replace(/[\s\u00a0]+/g, ' '), style); continue; }
            if (child.nodeType !== 1 || /^(SCRIPT|STYLE)$/.test(child.tagName)) continue;
            var own = { bold: style.bold, italic: style.italic, underline: style.underline, color: style.color, link: style.link };
            var tag = child.tagName, css = child.style;
            if (tag === 'B' || tag === 'STRONG' || css.fontWeight === 'bold' || Number(css.fontWeight) >= 600) own.bold = true;
            if (tag === 'I' || tag === 'EM' || css.fontStyle === 'italic') own.italic = true;
            if (tag === 'U' || /underline/.test(css.textDecoration || '')) own.underline = true;
            own.color = safeColor(css.color || child.getAttribute('color')) || own.color;
            if (tag === 'A' && child.hasAttribute('href')) own.link = child.getAttribute('href');
            if ((tag === 'BR' || tag === 'P' || tag === 'DIV') && runs.length) pushRun(runs, ' ', plain());
            walk(child, own);
        }
    })(body, plain());
    if (runs.length) {
        runs[0].text = runs[0].text.replace(/^ +/, '');
        runs[runs.length - 1].text = runs[runs.length - 1].text.replace(/ +$/, '');
    }
    return runs.filter(function (run) { return run.text; });
}

/* Writes runs into an element as text. A link is .tx-link with its reference in data-ref. */
function append(parent, runs) {
    runs.forEach(function (run) {
        var span = document.createElement('span');
        span.textContent = run.text;
        if (run.bold) span.style.fontWeight = 'bold';
        if (run.italic) span.style.fontStyle = 'italic';
        if (run.underline) span.style.textDecoration = 'underline';
        if (run.color) span.style.color = run.color;
        if (run.link != null) { span.className = 'tx-link'; span.setAttribute('role', 'link'); span.dataset.ref = run.link; }
        parent.appendChild(span);
    });
}

lib.HtmlMarkup = { parse: parse, parseHtml: parseHtml, escape: escape, append: append };
})(lib);
export const HtmlMarkup = lib.HtmlMarkup;
