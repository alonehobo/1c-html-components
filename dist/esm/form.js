/* Built from src/form.js by scripts/build.mjs. */
import { HtmlMarkup } from './markup.js';
import { HtmlTree } from './tree.js';
const lib = { HtmlMarkup, HtmlTree };
/* Elements of a 1C form: fields, buttons, flags, groups, pages, a table, a calendar.
 *
 *   var form = HtmlForm.create(element, {items: [{type, name, title, ...}], theme?, dark?, onEvent(event)});
 *
 * Types and their own options:
 *   input, password, text {value, hint, buttons: [list|choice|clear|open], choices, rows}
 *   select {value, choices}        number {value, digits, min, max, step, buttons: [spin]}
 *   date {value: 'yyyy-mm-dd'}     calendar {value, months}
 *   label {value: markup}          check, switch {value}
 *   radio, tumbler {value, choices}   progress, slider {value, min, max}
 *   button {default, icon, iconOnly, link}   menu {items}   buttons, bar, row {items}
 *   group {look: none|weak|normal|strong, collapsible, collapsed, items}
 *   pages {value, pages: [{name, title, items}]}
 *   table - options of HtmlTree and height in rows
 * Any of them takes disabled, hidden, width; fields also readOnly and required.
 * choices: ['value', ...] or [['value', 'presentation'], ...].
 *
 * Events: {type, name, id, value}; id is the name, for a table the id of its row.
 * change; click; choice and open (the buttons of a field); link {ref}; page; toggle.
 * set(name, {option: value}) changes an element without an event, get(name) is its value. */
(function (root, lib) {
'use strict';

var uid = 0;
var MONTHS = ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'];
var OF_MONTH = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
var DAYS = ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];
var ICONS = {
    list: '<path d="M4 6l4 4 4-4"/>',
    choice: '<path d="M2 7h2v2H2zM7 7h2v2H7zM12 7h2v2h-2z"/>',
    clear: '<path d="M4.5 4.5l7 7m0-7l-7 7"/>',
    open: '<path d="M6 2.5h7.5v7H6zM6 6H2.500v7.500H10v-4"/>',
    calendar: '<path d="M2.500 3.500h11v10h-11zM2.500 6.500h11M5.500 2v3m5-3v3M5 9h.01M8 9h.01M11 9h.01M5 11.500h.01M8 11.500h.01"/>',
    prev: '<path d="M10 4L6 8l4 4"/>',
    next: '<path d="M6 4l4 4-4 4"/>',
    minus: '<path d="M3 8h10"/>',
    plus: '<path d="M3 8h10M8 3v10"/>',
    edit: '<path class="tf-solid tf-edge" d="M9.500 3.900l3.700 3.700L8 12.700 4.300 9z"/><path class="tf-solid tf-body" d="M10.200 4.500l2.300 2.300-4.600 4.700-2.400-2.400z"/>'
        + '<path class="tf-solid tf-cap" d="M11 2h1.600L15 4.400V6l-1.500 1L10 3.500z"/><path class="tf-solid tf-wood" d="M4.500 8.900l3.400 3.400L6.500 13.900l-3 .700H2V13l1-2.700z"/>'
        + '<path class="tf-solid tf-tip" d="M5 10.200l2 2-.8 1-1.700.200-.7-.700.300-1.700z"/><path class="tf-solid tf-point" d="M2 13.800h2.300l-.5 1.200H2z"/>',
    refresh: '<path class="tf-ink tf-renew" d="M13 8.200A5 5 0 1 1 11.400 4.300"/><path class="tf-solid tf-leaf" d="M13 2.300V6H8.800z"/>',
    add: '<path class="tf-ink" d="M8 3v10M3 8h10"/>',
    'delete': '<path class="tf-ink" d="M4 4l8 8m0-8l-8 8"/>',
    search: '<path class="tf-ink" d="M11 7A4 4 0 1 1 3 7a4 4 0 0 1 8 0zM10 10l3.500 3.500"/>',
    print: '<path class="tf-ink" d="M4.500 6V2.500h7V6M4.500 11.500h-2V6h11v5.500h-2M4.500 9.500h7v4h-7z"/>',
    save: '<path class="tf-ink" d="M2.500 2.500h9l2 2v9h-11zM5 2.500V6h5.500V2.500M5 13.500V9h6v4.500"/>'
};
/* Buttons in a Taxi field: 20 x 23, drawn to whole pixels as 1C draws them. */
var TAXI_SIDE = {
    list: '<path class="tf-solid" d="M7 9h5v.4L9.500 12 7 9.400z"/>',
    choice: '<path class="tf-solid" d="M7 14h1v1H7zM10 14h1v1h-1zM13 14h1v1h-1z"/>',
    clear: '<path class="tf-thin" d="M6.900 7.900l5.200 5.200m0-5.200l-5.200 5.200"/>',
    open: '<path class="tf-thin" d="M9.500 6.500h5v5h-5zM8 9.500H6.500v5h5V13"/>',
    calendar: '<path class="tf-solid" d="M7 5h1v1H7zM11 5h1v1h-1zM5.500 6H7v1h1V6h3v1h1V6h1.500v1h.5v2H5V7h.5zM5 9h1v5h7V9h1v6H5z'
        + 'M7 10h1v1H7zM9 10h1v1H9zM11 10h1v1h-1zM7 12h1v1H7zM9 12h1v1H9zM11 12h1v1h-1z"/>'
};

/* The same buttons of 8.5: 24 x 24. */
var V85_SIDE = {
    list: '<path d="M7 9.500l5 5 5-5"/>',
    choice: '<path class="tf-solid" d="M5.200 12a1.800 1.800 0 1 1 3.600 0 1.800 1.800 0 1 1-3.600 0M10.200 12a1.800 1.800 0 1 1 3.600 0 1.800 1.800 0 1 1-3.600 0M15.200 12a1.800 1.800 0 1 1 3.600 0 1.800 1.800 0 1 1-3.600 0"/>',
    clear: '<path class="tf-solid" d="M5.250 12a6.750 6.750 0 1 1 13.500 0 6.750 6.750 0 1 1-13.500 0"/><path class="tf-cut" d="M9.200 9.200l5.600 5.600m0-5.600l-5.600 5.600"/>',
    open: '<path class="tf-wide" d="M4 10V6a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M3 14h7v7M10 14l-6.500 6.500"/>',
    calendar: '<path d="M5.750 5.750h12.500a1.500 1.500 0 0 1 1.500 1.500v10a1.500 1.500 0 0 1-1.500 1.500H5.750a1.500 1.500 0 0 1-1.500-1.500v-10a1.500 1.500 0 0 1 1.500-1.500zM4.250 9.300h15.500M7.800 3.800v2m8.400-2v2"/>'
        + '<path class="tf-solid" d="M8 11.800h1.400v1.400H8zM11.300 11.800h1.400v1.400h-1.400zM14.600 11.800H16v1.400h-1.400zM8 14.600h1.400V16H8zM11.300 14.600h1.400V16h-1.400zM14.600 14.600H16V16h-1.400z"/>',
    minus: '<path class="tf-wide" d="M6 12h12"/>',
    plus: '<path class="tf-wide" d="M5 12h14M12 5v14"/>'
};

/* Pictures of buttons in 8.5: thin grey lines, 24 x 24. */
var V85_ICONS = {
    edit: '<path d="M3.900 20.100l.7-4.600L15.700 4.400q1.400-1.200 2.800 0l1 1q1.300 1.400 0 2.800L8.600 19.100zM14 6.800l3.300 3.300"/>',
    prev: '<path class="tf-wide" d="M19 12H6M11 6.500L5.500 12l5.500 5.500"/>',
    next: '<path class="tf-wide" d="M5 12h13M13 6.500l5.500 5.500-5.500 5.500"/>',
    refresh: '<path d="M20.800 14.200A9.100 9.100 0 1 1 19.900 7.600"/><path class="tf-wide tf-sharp" d="M21 3v6h-6"/>'
};

function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

/* A name from the set above or a picture of the caller as a data: address. */
function icon(name, v85) {
    var box = el('span', 'tf-icon');
    box.setAttribute('aria-hidden', 'true');
    if (v85 && V85_ICONS[name]) { box.innerHTML = '<svg viewBox="0 0 24 24">' + V85_ICONS[name] + '</svg>'; return box; }
    if (ICONS[name]) box.innerHTML = '<svg viewBox="0 0 16 16">' + ICONS[name] + '</svg>';
    else if (/^data:image\//.test(name)) { var img = el('img'); img.src = name; img.alt = ''; box.appendChild(img); }
    return box;
}

/* 'auto': as the system shows its windows. */
function isDark(dark) {
    if (dark !== 'auto') return !!dark;
    return !!(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
}

function pairs(choices) {
    return (choices || []).map(function (c) { return Array.isArray(c) ? { value: c[0], text: c[1] } : { value: c, text: String(c) }; });
}

function two(n) { return (n < 10 ? '0' : '') + n; }
function iso(d) { return ('000' + d.getFullYear()).slice(-4) + '-' + two(d.getMonth() + 1) + '-' + two(d.getDate()); }
function day(y, m, d) { var date = new Date(2000, 0, 1); date.setFullYear(y, m, d); return date; }
function fromIso(text) {
    var m = /^(\d{4})-(\d\d)-(\d\d)/.exec(text || '');
    return m && Number(m[1]) > 1 ? day(Number(m[1]), m[2] - 1, Number(m[3])) : null;
}
function showDate(text) { var d = fromIso(text); return d ? two(d.getDate()) + '.' + two(d.getMonth() + 1) + '.' + d.getFullYear() : ''; }

/* 18.12.2026, 18.12.26, 18.12, 18122026: as a 1C date field takes them. undefined: not a date. */
function readDate(text) {
    var now = new Date(), m;
    text = text.trim();
    if (!text) return '';
    m = /^(\d{1,2})\D+(\d{1,2})(?:\D+(\d{2}|\d{4}))?\D*$/.exec(text) || /^(\d\d)(\d\d)(\d{2}|\d{4})$/.exec(text);
    if (!m) return undefined;
    var year = m[3] ? Number(m[3]) + (m[3].length === 2 ? 2000 : 0) : now.getFullYear();
    var date = day(year, m[2] - 1, Number(m[1]));
    return date.getMonth() === m[2] - 1 && date.getDate() === Number(m[1]) ? iso(date) : undefined;
}

function showNumber(value, digits) {
    if (value == null || value === '') return '';
    return Number(value).toLocaleString('ru-RU', digits == null ? {} : { minimumFractionDigits: digits, maximumFractionDigits: digits });
}
function readNumber(text, digits) {
    text = text.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.');
    if (!text) return 0;
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(text)) return undefined;
    return digits == null ? Number(text) : Number(Number(text).toFixed(digits));
}

function Form(host, options) {
    var self = this;
    this.emit = options.onEvent || function () {};
    this.options = options;
    this.root = el('div', 'tx-form ' + (options.theme === 'v85' ? 'tx-v85' : 'tx-taxi') + (isDark(options.dark) ? ' tx-dark' : ''));
    this.elements = Object.create(null);
    host.appendChild(this.root);
    this.build(options.items || [], this.root);
    this.settle();
    this.onOutside = function (e) { if (self.popup && !self.popup.box.contains(e.target) && !self.popup.anchor.contains(e.target)) self.close(); };
    document.addEventListener('mousedown', this.onOutside);
    this.onResize = function () { self.fit(); };
    root.addEventListener('resize', this.onResize);
    /* The old WebKit has no :focus-visible. */
    this.onModality = function (e) { self.root.classList.toggle('tx-keys', e.type === 'keydown'); };
    document.addEventListener('keydown', this.onModality, true);
    document.addEventListener('mousedown', this.onModality, true);
    /* WebKit leaves a pressed button or flag without the focus, 1C gives it. */
    this.root.addEventListener('mousedown', function (e) {
        var node = e.target.closest('button, input');
        if (!node || node.disabled || node.tabIndex < 0 || !/^(button|checkbox|radio)$/.test(node.type)) return;
        setTimeout(function () { if (document.activeElement !== node) node.focus(); }, 0);
    });
}

var P = Form.prototype;

P.build = function (items, into) {
    var self = this;
    items.forEach(function (item) { into.appendChild(self.make(item)); });
};

/* What needs sizes of the page: the width of the titles' column (measured as text, so that
 * closed pages count too) and the rows of tables. The WebKit of the 1C client has no
 * display: contents, gap, inset, :is() or :has(), hence no subgrid of titles in CSS. */
P.settle = function () {
    var self = this, pen = document.createElement('canvas').getContext('2d'), css = getComputedStyle(this.root);
    pen.font = css.fontSize + ' ' + css.fontFamily;
    Array.prototype.forEach.call(this.root.querySelectorAll('.tf-grid'), function (grid) {
        var width = 0;
        Array.prototype.forEach.call(grid.children, function (node) {
            var title = node.classList.contains('tf-field') && !node.classList.contains('tf-top') && !node.classList.contains('tf-radios-field')
                && node.style.display !== 'none' && node.querySelector('.tf-title');
            if (title) width = Math.max(width, Math.ceil(pen.measureText(title.textContent + ':').width));
        });
        grid.style.setProperty('--tf-col', width ? width + 5 + 'px' : '0px');
    });
    Object.keys(this.elements).forEach(function (name) { if (self.elements[name].node.tree) self.elements[name].node.tree.flatten(); });
    this.fit();
};

P.fit = function () {
    Array.prototype.forEach.call(this.root.querySelectorAll('.tf-cal-field'), function (box) { box.fit(); });
};

/* An element keeps its description: a change of it rebuilds the element in place. */
P.make = function (item) {
    if (!MAKE[item.type]) throw new Error('Неизвестный вид элемента: ' + item.type);
    var name = item.name || '', known = this.elements[name];
    if (name && known && known.item !== item) throw new Error('Повторяется имя элемента: ' + name);
    var id = known ? known.id : 'tf' + (++uid), node = MAKE[item.type](this, item, id);
    node.classList.add('tf-item');
    if (item.hidden) node.style.display = 'none';
    if (name) { this.elements[name] = { item: item, node: node, id: id }; node.dataset.name = name; }
    return node;
};

P.element = function (name) {
    var element = this.elements[name];
    if (!element) throw new Error('Нет элемента с именем: ' + name);
    return element;
};

P.set = function (name, changes) {
    var element = this.element(name), old = element.node, focus = old.contains(document.activeElement) && document.activeElement.id;
    Object.keys(changes).forEach(function (key) { element.item[key] = changes[key]; });
    if (this.popup && old.contains(this.popup.anchor)) this.close();
    if (old.tree) old.tree.destroy();
    old.parentNode.replaceChild(this.make(element.item), old);
    this.settle();
    if (focus && document.getElementById(focus)) document.getElementById(focus).focus();
};

P.get = function (name) { return this.element(name).item.value; };

P.fire = function (type, item, value, ref) {
    var event = { type: type, name: item.name || '', id: item.name || '' };
    if (value !== undefined) event.value = value;
    if (ref !== undefined) event.ref = ref;
    this.emit(event);
};

P.change = function (item, value) {
    if (item.value === value) return;
    item.value = value;
    this.fire('change', item, value);
};

/* ---- Popups: one at a time, below its anchor or above it when there is more room ---- */

P.open = function (anchor, box, width) {
    this.close();
    box.classList.add('tf-popup');
    this.root.appendChild(box);
    this.popup = { box: box, anchor: anchor };
    var a = anchor.getBoundingClientRect(), r = this.root.getBoundingClientRect(), page = document.documentElement;
    if (width) box.style.minWidth = 318 + 'px';
    var v85 = this.options.theme === 'v85', menu = v85 && box.getAttribute('role') === 'menu', gap = menu ? 7 : v85 ? 4 : 0;
    var below = page.clientHeight - a.bottom - gap - 3, above = a.top - gap - 3, up = box.offsetHeight > below && above > below;
    box.style.maxHeight = Math.max(60, up ? above : below) + 'px';
    box.style.left = Math.max(0, Math.min(a.left - (menu ? 16 : 0), page.clientWidth - box.offsetWidth - 2) - r.left) + this.root.scrollLeft + 'px';
    box.style.top = (up ? a.top - box.offsetHeight - gap : a.bottom + gap) - r.top + this.root.scrollTop + 'px';
    if (menu) {
        box.style.setProperty('--tf-notch', a.left + a.width / 2 - box.getBoundingClientRect().left + 'px');
        box.classList.toggle('tf-up', up);
    }
    anchor.setAttribute('aria-expanded', 'true');
};

P.close = function (focus) {
    if (!this.popup) return;
    var popup = this.popup;
    this.popup = null;
    popup.anchor.setAttribute('aria-expanded', 'false');
    popup.box.parentNode.removeChild(popup.box);
    if (focus) focus.focus();
};

/* entries: [{text, value, icon, disabled}]; pick(entry) */
P.list = function (anchor, back, role, entries, current, pick) {
    var self = this, box = el('div', 'tf-list'), menu = role === 'menu';
    if (this.popup && this.popup.anchor === anchor) { this.close(back); return; }
    box.setAttribute('role', role);
    entries.forEach(function (entry) {
        var row = el('div', 'tf-option');
        row.tabIndex = -1;
        row.setAttribute('role', menu ? 'menuitem' : 'option');
        if (!menu) row.setAttribute('aria-selected', String(entry.value === current));
        if (entry.disabled) row.setAttribute('aria-disabled', 'true');
        if (menu) row.appendChild(entry.icon ? icon(entry.icon, self.options.theme === 'v85') : el('span', 'tf-icon'));
        row.appendChild(el('span', '', entry.text));
        row.addEventListener('click', function () { if (!entry.disabled) { self.close(back); pick(entry); } });
        row.addEventListener('mousemove', function () { if (document.activeElement !== row) row.focus(); });
        box.appendChild(row);
    });
    box.addEventListener('keydown', function (e) {
        var rows = box.children, at = Array.prototype.indexOf.call(rows, document.activeElement);
        if (e.key === 'ArrowDown') rows[(at + 1) % rows.length].focus();
        else if (e.key === 'ArrowUp') rows[(at + rows.length - 1) % rows.length].focus();
        else if (e.key === 'Home') rows[0].focus();
        else if (e.key === 'End') rows[rows.length - 1].focus();
        else if (e.key === 'Enter' || e.key === ' ') document.activeElement.click();
        else if (e.key === 'Escape' || e.key === 'Tab') self.close(back);
        else return;
        e.preventDefault();
    });
    this.open(anchor, box, !menu && this.options.theme !== 'v85');
    var start = box.querySelector('[aria-selected="true"]') || box.firstChild;
    if (start) start.focus();
};

/* ---- Parts ---- */

/* A titled element: the title beside it in Taxi, above it in 8.5. */
function field(item, id, control, cls) {
    var node = el('div', 'tf-field' + (cls ? ' ' + cls : '') + (item.disabled ? ' tf-disabled' : item.readOnly ? ' tf-view' : ''));
    if (item.title) {
        var title = el(control.id === id ? 'label' : 'span', 'tf-title', item.title);
        if (control.id === id) title.htmlFor = id;
        title.id = id + '-title';
        if (item.required) title.classList.add('tf-required');
        node.appendChild(title);
    }
    var place = el('div', 'tf-place');
    place.appendChild(control.parentNode || control);
    if (item.width) place.style.width = item.width + 'px';
    node.appendChild(place);
    return node;
}

function sideButton(form, box, item, name, label, action) {
    var button = el('button', 'tf-side tf-side-' + name);
    button.type = 'button';
    button.tabIndex = -1;
    button.title = label;
    button.setAttribute('aria-label', label);
    button.disabled = !!(item.disabled || (item.readOnly && name !== 'open'));
    var sign = icon(name);
    if (form.options.theme === 'v85') sign.innerHTML = '<svg viewBox="0 0 24 24">' + V85_SIDE[name] + '</svg>';
    else if (TAXI_SIDE[name]) sign.innerHTML = '<svg viewBox="0 0 20 23">' + TAXI_SIDE[name] + '</svg>';
    button.appendChild(sign);
    button.addEventListener('click', action);
    box.appendChild(button);
    return button;
}

function editor(item, id, tag) {
    var box = el('div', 'tf-box' + (item.readOnly ? ' tf-readonly' : '')), input = el(tag || 'input', 'tf-input');
    input.id = id;
    input.disabled = !!item.disabled;
    input.readOnly = !!item.readOnly;
    if (item.hint) input.placeholder = item.hint;
    if (item.required) input.setAttribute('aria-required', 'true');
    function mark() { box.classList.toggle('tf-empty', !!item.required && !input.value); }
    input.addEventListener('input', mark);
    input.addEventListener('change', mark);
    box.appendChild(input);
    return { box: box, input: input, mark: mark };
}

function textField(form, item, id) {
    var e = editor(item, id), buttons = item.buttons || [];
    if (item.type === 'password') { e.input.type = 'password'; e.input.autocomplete = 'off'; }
    else e.input.type = 'text';
    e.input.value = item.value == null ? '' : item.value;
    e.input.addEventListener('change', function () { form.change(item, e.input.value); });
    function put(value) { e.input.value = value; e.mark(); form.change(item, value); }
    function drop() {
        form.list(e.box, e.input, 'listbox', pairs(item.choices), item.value, function (entry) { put(entry.text); });
    }
    if (buttons.indexOf('list') >= 0) sideButton(form, e.box, item, 'list', 'Выбрать из списка', drop);
    if (buttons.indexOf('choice') >= 0) sideButton(form, e.box, item, 'choice', 'Выбрать', function () { form.fire('choice', item, item.value); });
    if (buttons.indexOf('clear') >= 0) sideButton(form, e.box, item, 'clear', 'Очистить', function () { put(''); e.input.focus(); });
    e.input.addEventListener('keydown', function (ev) {
        if (item.readOnly) return;
        if (ev.key === 'F4' && buttons.indexOf('choice') >= 0) form.fire('choice', item, item.value);
        else if (ev.key === 'ArrowDown' && buttons.indexOf('list') >= 0) drop();
        else return;
        ev.preventDefault();
    });
    e.mark();
    var node = field(item, id, e.input);
    /* 8.5 keeps this button outside the box. */
    if (buttons.indexOf('open') >= 0) sideButton(form, form.options.theme === 'v85' ? node.lastChild : e.box, item, 'open', 'Открыть',
        function () { form.fire('open', item, item.value); });
    return node;
}

function toggle(form, item, id, cls) {
    var node = el('label', 'tf-flag tf-flag-' + cls.slice(3) + (item.disabled ? ' tf-disabled' : '')), input = el('input', cls);
    input.type = 'checkbox';
    input.id = id;
    input.checked = !!item.value;
    input.disabled = !!(item.disabled || item.readOnly);
    if (cls === 'tf-switch') input.setAttribute('role', 'switch');
    input.addEventListener('change', function () { form.change(item, input.checked); });
    node.appendChild(input);
    node.appendChild(el('span', 'tf-flag-title', item.title));
    return node;
}

function options(form, item, id, cls) {
    var box = el('div', cls);
    box.setAttribute('role', 'radiogroup');
    if (item.title) box.setAttribute('aria-labelledby', id + '-title');
    pairs(item.choices).forEach(function (choice, i) {
        var label = el('label', 'tf-flag'), input = el('input', 'tf-radio');
        input.type = 'radio';
        input.name = id;
        input.id = id + '-' + i;
        input.checked = choice.value === item.value;
        input.disabled = !!(item.disabled || item.readOnly);
        input.addEventListener('change', function () { form.change(item, choice.value); });
        label.appendChild(input);
        label.appendChild(el('span', 'tf-flag-title', choice.text));
        box.appendChild(label);
    });
    return field(item, id, box, cls + '-field');
}

function button(form, item, id) {
    var node = el('button', item.link ? 'tf-hyper' : 'tf-button' + (item.default ? ' tf-default' : '') + (item.iconOnly ? ' tf-only' : ''));
    node.type = 'button';
    node.id = id;
    node.disabled = !!item.disabled;
    if (item.icon) node.appendChild(icon(item.icon, form.options.theme === 'v85'));
    if (item.iconOnly) { node.title = item.title; node.setAttribute('aria-label', item.title); }
    else node.appendChild(el('span', '', item.title));
    if (item.width) node.style.width = item.width + 'px';
    return node;
}

/* One month or several; the days are one stop of Tab, arrows walk them. */
function textWidth(text) {
    var pen = document.createElement('canvas').getContext('2d');
    pen.font = '500 16px "Roboto Medium", Roboto, Arial, sans-serif';
    return Math.ceil(pen.measureText(text).width);
}

function calendar(value, months, v85, pick, side) {
    var box = el('div', 'tf-calendar'), chosen = fromIso(value), today = new Date(), cursor = chosen || today;
    var shown = day(cursor.getFullYear(), cursor.getMonth(), 1), panel, most = months;

    function selector(values, current, label, choose) {
        var select = el('select', 'tf-cal-select');
        select.setAttribute('aria-label', label);
        values.forEach(function (v) { var o = el('option', '', v.text); o.value = v.value; o.selected = v.value === current; select.appendChild(o); });
        select.addEventListener('change', function () { choose(Number(select.value)); paint(); });
        /* In 8.5 the arrow stands right after the text, so the list is as wide as its current value. */
        if (v85) select.style.width = textWidth(select.options[select.selectedIndex].text) + 20 + 'px';
        return select;
    }
    function step(n, name, label) {
        var b = el('button', 'tf-cal-step tf-cal-' + name);
        b.type = 'button';
        b.title = label;
        b.setAttribute('aria-label', label);
        b.appendChild(icon(name, v85));
        b.addEventListener('click', function () { shown.setMonth(shown.getMonth() + n); paint(); });
        return b;
    }
    function month(offset) {
        var first = day(shown.getFullYear(), shown.getMonth() + offset, 1), y = first.getFullYear(), m = first.getMonth();
        var part = el('div', 'tf-month'), head = el('div', 'tf-cal-head'), grid = el('div', 'tf-days');
        if (!offset) {
            var years = [];
            for (var i = y - 60; i <= y + 20; i++) years.push({ value: i, text: String(i) });
            head.appendChild(step(-1, 'prev', 'Предыдущий месяц'));
            head.appendChild(selector(MONTHS.map(function (t, n) { return { value: n, text: t }; }), m, 'Месяц', function (v) { shown.setMonth(v); }));
            head.lastChild.classList.add('tf-cal-month');
            var choose = selector(years, y, 'Год', function (v) { shown.setFullYear(v); });
            choose.classList.add('tf-cal-year');
            if (side) panel = sidebar(choose, m); else head.appendChild(choose);
        } else {
            head.appendChild(el('span', 'tf-cal-select tf-cal-month', MONTHS[m]));
            head.appendChild(el('span', 'tf-cal-select tf-cal-year', String(y)));
        }
        if (offset === (v85 ? months - 1 : 0)) head.appendChild(step(1, 'next', 'Следующий месяц'));
        grid.setAttribute('role', 'grid');
        grid.setAttribute('aria-label', MONTHS[m] + ' ' + y);
        function line() { var l = el('div', 'tf-week'); l.setAttribute('role', 'row'); grid.appendChild(l); return l; }
        var names = line();
        DAYS.forEach(function (name, n) {
            var h = el('span', 'tf-dow' + (n > 4 ? ' tf-weekend' : ''), name);
            h.setAttribute('role', 'columnheader');
            names.appendChild(h);
        });
        var date = day(y, m, 1 - (first.getDay() + 6) % 7);
        for (var w = 0; w < 6; w++) for (var d = 0, week = line(); d < 7; d++) {
            var b = el('button', 'tf-day' + (d > 4 ? ' tf-weekend' : '') + (date.getMonth() !== m ? ' tf-other' : ''), String(date.getDate()));
            b.type = 'button';
            b.dataset.date = iso(date);
            b.setAttribute('role', 'gridcell');
            b.setAttribute('aria-label', date.getDate() + ' ' + OF_MONTH[date.getMonth()] + ' ' + date.getFullYear());
            var same = date.getMonth() === m;
            /* Between two months shown side by side the days of the neighbour are left out, as in 1C. */
            if (!same && ((offset > 0 && date < first) || (offset < months - 1 && date > first))) b.classList.add('tf-none');
            b.setAttribute('aria-selected', String(same && !!chosen && iso(date) === iso(chosen)));
            b.disabled = b.classList.contains('tf-none');
            b.tabIndex = same && iso(date) === iso(cursor) ? 0 : -1;
            if (iso(date) === iso(today)) b.classList.add('tf-today');
            week.appendChild(b);
            date.setDate(date.getDate() + 1);
        }
        part.appendChild(head);
        part.appendChild(grid);
        return part;
    }
    function sidebar(year, at) {
        var node = el('div', 'tf-cal-side'), names = el('div', 'tf-cal-names');
        node.appendChild(year);
        MONTHS.forEach(function (name, n) {
            var b = el('button', 'tf-cal-name', name.slice(0, 3));
            b.type = 'button';
            b.setAttribute('aria-label', name);
            b.setAttribute('aria-pressed', String(n === at));
            b.addEventListener('click', function () { shown.setMonth(n); paint(); });
            names.appendChild(b);
        });
        node.appendChild(names);
        return node;
    }
    function paint(focus) {
        var held = box.contains(document.activeElement) && document.activeElement.className;
        box.textContent = '';
        var all = el('div', 'tf-months'), inner = el('div', 'tf-cal-in');
        for (var i = 0; i < months; i++) all.appendChild(month(i));
        if (side) inner.appendChild(panel);
        inner.appendChild(all);
        box.appendChild(inner);
        var now = el('button', 'tf-hyper tf-cal-today');
        now.type = 'button';
        now.appendChild(el('span', '', 'Сегодня'));
        if (!side) now.appendChild(el('span', 'tf-cal-full', ', ' + today.getDate() + ' ' + OF_MONTH[today.getMonth()] + ' ' + today.getFullYear() + ' г.'));
        now.addEventListener('click', function () { take(iso(today)); });
        (side ? panel : inner).appendChild(now);
        if (!box.querySelector('.tf-day[tabindex="0"]')) box.querySelector('.tf-day:not(.tf-other)').tabIndex = 0;
        if (focus) box.querySelector('.tf-day[tabindex="0"]').focus();
        else if (held) { var same = box.getElementsByClassName(held)[0]; if (same) same.focus(); }
    }
    function take(text) {
        chosen = cursor = fromIso(text);
        shown = day(chosen.getFullYear(), chosen.getMonth(), 1);
        paint(true);
        pick(text);
    }
    box.addEventListener('click', function (e) { var b = e.target.closest('.tf-day'); if (b) take(b.dataset.date); });
    box.addEventListener('keydown', function (e) {
        var b = e.target.closest('.tf-day'), move = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key];
        if (!b || (!move && !/^Page(Up|Down)$/.test(e.key))) return;
        var at = fromIso(b.dataset.date);
        if (move) at.setDate(at.getDate() + move);
        else {
            var to = at.getMonth() + (e.key === 'PageUp' ? -1 : 1), last = day(at.getFullYear(), to + 1, 0).getDate();
            at = day(at.getFullYear(), to, Math.min(at.getDate(), last));
        }
        cursor = at;
        var span = (at.getFullYear() - shown.getFullYear()) * 12 + at.getMonth() - shown.getMonth();
        if (span < 0 || span >= months) shown = day(at.getFullYear(), at.getMonth(), 1);
        paint(true);
        e.preventDefault();
    });
    paint();
    /* Only whole months that fit are shown: the last of them has the arrow and the days of its neighbour. */
    box.fit = function () {
        var room = box.clientWidth - (v85 ? 0 : 22), one = v85 ? 294 : 246, gap = v85 ? 24 : 6;
        if (most < 2 || !box.clientWidth) return;
        var count = Math.max(1, Math.min(most, Math.floor((room + gap) / (one + gap))));
        if (count !== months) { months = count; paint(); }
    };
    return { box: box, focus: function () { paint(true); } };
}

/* ---- Elements ---- */

var MAKE = {
    input: textField,
    password: textField,

    text: function (form, item, id) {
        var e = editor(item, id, 'textarea');
        e.box.classList.add('tf-area');
        e.input.rows = item.rows || 3;
        e.input.value = item.value == null ? '' : item.value;
        e.input.addEventListener('change', function () { form.change(item, e.input.value); });
        e.mark();
        return field(item, id, e.input, 'tf-top');
    },

    select: function (form, item, id) {
        var box = el('div', 'tf-box tf-choice' + (item.readOnly ? ' tf-readonly' : '')), input = el('button', 'tf-input');
        var list = pairs(item.choices), off = item.disabled || item.readOnly;
        input.type = 'button';
        input.id = id;
        input.disabled = !!item.disabled;
        input.setAttribute('role', 'combobox');
        input.setAttribute('aria-haspopup', 'listbox');
        input.setAttribute('aria-expanded', 'false');
        function show() {
            var chosen = list.filter(function (c) { return c.value === item.value; })[0];
            input.textContent = chosen ? chosen.text : item.hint || '';
            box.classList.toggle('tf-empty', !!item.required && !chosen);
        }
        function put(value) { form.change(item, value); show(); }
        function drop() { if (!off) form.list(box, input, 'listbox', list, item.value, function (entry) { put(entry.value); }); }
        input.addEventListener('click', drop);
        input.addEventListener('keydown', function (e) {
            if (off || (e.key !== 'ArrowDown' && e.key !== 'ArrowUp')) return;
            e.preventDefault();
            if (e.altKey) { drop(); return; }
            var at = list.map(function (c) { return c.value; }).indexOf(item.value) + (e.key === 'ArrowDown' ? 1 : -1);
            if (list[at]) put(list[at].value);
        });
        box.appendChild(input);
        sideButton(form, box, item, 'list', 'Выбрать из списка', drop);
        show();
        return field(item, id, input);
    },

    number: function (form, item, id) {
        var e = editor(item, id), spin = (item.buttons || []).indexOf('spin') >= 0;
        e.input.type = 'text';
        e.input.inputMode = 'decimal';
        function show() { e.input.value = showNumber(item.value, item.digits); e.mark(); }
        function put(value) {
            if (item.min != null) value = Math.max(item.min, value);
            if (item.max != null) value = Math.min(item.max, value);
            form.change(item, value);
            show();
        }
        function step(sign) {
            var typed = readNumber(e.input.value, item.digits);
            put(Number(((typed === undefined ? Number(item.value) || 0 : typed) + sign * (item.step || 1)).toFixed(10)));
        }
        e.input.addEventListener('change', function () {
            var value = readNumber(e.input.value, item.digits);
            if (value === undefined) show(); else put(value);
        });
        e.input.addEventListener('keydown', function (ev) {
            if (!spin || item.readOnly || (ev.key !== 'ArrowUp' && ev.key !== 'ArrowDown')) return;
            step(ev.key === 'ArrowUp' ? 1 : -1);
            ev.preventDefault();
        });
        show();
        var node = field(item, id, e.input, 'tf-number');
        if (spin) {
            var pair = el('span', 'tf-spin');
            sideButton(form, pair, item, 'minus', 'Уменьшить', function () { step(-1); });
            sideButton(form, pair, item, 'plus', 'Увеличить', function () { step(1); });
            node.lastChild.appendChild(pair);
        }
        return node;
    },

    date: function (form, item, id) {
        var e = editor(item, id);
        e.input.type = 'text';
        e.input.inputMode = 'numeric';
        if (!item.hint) e.input.placeholder = '  .  .    ';
        function show() { e.input.value = showDate(item.value); e.mark(); }
        function drop() {
            if (form.popup && form.popup.anchor === e.box) { form.close(e.input); return; }
            var view = calendar(item.value, 1, form.options.theme === 'v85', function (value) { form.close(e.input); form.change(item, value); show(); }, form.options.theme !== 'v85');
            view.box.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') { form.close(e.input); ev.preventDefault(); } });
            view.box.setAttribute('role', 'dialog');
            view.box.setAttribute('aria-label', 'Выбор даты');
            form.open(e.box, view.box);
            view.focus();
        }
        e.input.addEventListener('change', function () {
            var value = readDate(e.input.value);
            if (value !== undefined) form.change(item, value);
            show();
        });
        e.input.addEventListener('keydown', function (ev) {
            if (item.readOnly || (ev.key !== 'F4' && !(ev.key === 'ArrowDown' && ev.altKey))) return;
            drop();
            ev.preventDefault();
        });
        sideButton(form, e.box, item, 'calendar', 'Выбрать дату', drop);
        show();
        return field(item, id, e.input, 'tf-date');
    },

    calendar: function (form, item, id) {
        var view = calendar(item.value, item.months || 1, form.options.theme === 'v85', function (value) { if (!item.readOnly) form.change(item, value); });
        view.box.id = id;
        view.box.setAttribute('role', 'group');
        view.box.setAttribute('aria-label', item.title || 'Календарь');
        view.box.classList.add('tf-wide', 'tf-cal-field');
        if (item.readOnly) view.box.classList.add('tf-view');
        if (item.disabled) {
            view.box.classList.add('tf-disabled');
            Array.prototype.forEach.call(view.box.querySelectorAll('button, select'), function (b) { b.disabled = true; });
        }
        return view.box;
    },

    label: function (form, item, id) {
        var text = el('span', 'tf-label');
        lib.HtmlMarkup.append(text, lib.HtmlMarkup.parse(item.value));
        Array.prototype.forEach.call(text.querySelectorAll('.tx-link'), function (link) {
            link.tabIndex = 0;
            link.addEventListener('click', function () { form.fire('link', item, undefined, link.dataset.ref); });
            link.addEventListener('keydown', function (e) { if (e.key === 'Enter') { link.click(); e.preventDefault(); } });
        });
        return field(item, id, text, item.title ? 'tf-text' : 'tf-text tf-plain');
    },

    check: function (form, item, id) { return toggle(form, item, id, 'tf-check'); },
    'switch': function (form, item, id) { return toggle(form, item, id, 'tf-switch'); },
    radio: function (form, item, id) { return options(form, item, id, 'tf-radios'); },
    tumbler: function (form, item, id) { return options(form, item, id, 'tf-tumbler'); },

    progress: function (form, item, id) {
        var box = el('div', 'tf-progress'), bar = el('div', 'tf-bar'), min = item.min || 0, max = item.max == null ? 100 : item.max;
        var part = Math.round(Math.max(0, Math.min(1, (item.value - min) / (max - min))) * 100);
        box.setAttribute('role', 'progressbar');
        box.setAttribute('aria-valuenow', String(part));
        box.setAttribute('aria-valuemin', '0');
        box.setAttribute('aria-valuemax', '100');
        if (item.title) box.setAttribute('aria-labelledby', id + '-title');
        bar.style.width = part + '%';
        box.appendChild(bar);
        box.appendChild(el('span', 'tf-percent', part + '%'));
        /* In 8.5 the part of the text that lies on the bar is of another colour. */
        if (form.options.theme === 'v85') {
            var over = el('span', 'tf-percent tf-over', part + '%');
            over.setAttribute('aria-hidden', 'true');
            over.style.webkitClipPath = over.style.clipPath = 'inset(0 ' + (100 - part) + '% 0 0)';
            box.appendChild(over);
        }
        return field(item, id, box, 'tf-progress-field');
    },

    slider: function (form, item, id) {
        var input = el('input', 'tf-slider'), min = item.min || 0, max = item.max == null ? 100 : item.max;
        input.type = 'range';
        input.id = id;
        input.min = min;
        input.max = max;
        input.step = item.step || 1;
        input.value = item.value || 0;
        input.disabled = !!(item.disabled || item.readOnly);
        var box = el('div', 'tf-slide');
        box.appendChild(input);
        for (var i = 0; i <= 20; i++) { var tick = el('span', 'tf-tick'); tick.style.setProperty('--tf-at', i / 20); box.appendChild(tick); }
        function paint() {
            var part = (input.value - min) / (max - min);
            input.style.setProperty('--tf-part', part);
            for (var n = 0; n <= 20; n++) box.children[n + 1].classList.toggle('tf-on', Math.abs(n / 20 - part) < .001);
        }
        input.addEventListener('input', paint);
        input.addEventListener('change', function () { form.change(item, Number(input.value)); });
        paint();
        return field(item, id, input, 'tf-top tf-slider-field');
    },

    button: function (form, item, id) {
        var node = button(form, item, id);
        node.addEventListener('click', function () { form.fire('click', item); });
        return node;
    },

    menu: function (form, item, id) {
        var node = button(form, item, id);
        node.classList.add('tf-menu');
        node.setAttribute('aria-haspopup', 'menu');
        node.setAttribute('aria-expanded', 'false');
        node.appendChild(form.options.theme === 'v85' ? icon('list') : el('span', 'tf-caret'));
        node.addEventListener('click', function () {
            form.list(node, node, 'menu', (item.items || []).map(function (i) {
                return { text: i.title, icon: i.icon, disabled: i.disabled, item: i };
            }), null, function (entry) { form.fire('click', entry.item); });
        });
        return node;
    },

    buttons: function (form, item) { var node = el('div', 'tf-joined'); form.build(item.items, node); return node; },

    bar: function (form, item) {
        var node = el('div', 'tf-bar-row tf-wide');
        node.setAttribute('role', 'toolbar');
        if (item.title) node.setAttribute('aria-label', item.title);
        form.build(item.items, node);
        return node;
    },

    /* Buttons of a row are of one width in Taxi, as 1C lays them out. */
    row: function (form, item) {
        var node = el('div', 'tf-row tf-wide'), even = null;
        item.items.forEach(function (child) {
            if (child.type === 'button' && !child.link) {
                if (!even) node.appendChild(even = el('div', 'tf-even'));
                even.appendChild(form.make(child));
            } else { even = null; node.appendChild(form.make(child)); }
        });
        return node;
    },

    group: function (form, item, id) {
        var node = el('div', 'tf-group tf-wide tf-look-' + (item.look || 'none')), inner = el('div', 'tf-grid');
        node.setAttribute('role', 'group');
        inner.id = id + '-in';
        if (item.title) {
            var title = el(item.collapsible ? 'button' : 'div', 'tf-group-title', item.title);
            title.id = id;
            node.setAttribute('aria-labelledby', id);
            node.appendChild(title);
            if (item.collapsible) {
                title.type = 'button';
                title.classList.add('tf-fold');
                title.setAttribute('aria-controls', inner.id);
                var show = function () {
                    title.setAttribute('aria-expanded', String(!item.collapsed));
                    inner.style.display = item.collapsed ? 'none' : '';
                };
                title.addEventListener('click', function () { item.collapsed = !item.collapsed; show(); form.fire('toggle', item, !item.collapsed); });
                show();
            }
        }
        form.build(item.items || [], inner);
        node.appendChild(inner);
        return node;
    },

    pages: function (form, item, id) {
        var node = el('div', 'tf-pages tf-wide'), tabs = el('div', 'tf-tabs');
        tabs.setAttribute('role', 'tablist');
        if (item.title) tabs.setAttribute('aria-label', item.title);
        node.appendChild(tabs);
        if (item.value == null && item.pages.length) item.value = item.pages[0].name;
        item.pages.forEach(function (page, i) {
            var tab = el('button', 'tf-tab', page.title), body = el('div', 'tf-page tf-grid');
            tab.type = 'button';
            tab.id = id + '-tab' + i;
            body.id = id + '-page' + i;
            tab.setAttribute('role', 'tab');
            tab.setAttribute('aria-controls', body.id);
            body.setAttribute('role', 'tabpanel');
            body.setAttribute('aria-labelledby', tab.id);
            tab.addEventListener('click', function () { if (item.value !== page.name) { item.value = page.name; show(); form.fit(); form.fire('page', item, page.name); } });
            form.build(page.items || [], body);
            tabs.appendChild(tab);
            node.appendChild(body);
        });
        function show() {
            item.pages.forEach(function (page, i) {
                var on = page.name === item.value;
                tabs.children[i].setAttribute('aria-selected', String(on));
                tabs.children[i].tabIndex = on ? 0 : -1;
                node.children[i + 1].style.display = on ? '' : 'none';
            });
        }
        tabs.addEventListener('keydown', function (e) {
            var move = { ArrowLeft: -1, ArrowRight: 1 }[e.key], all = tabs.children;
            if (!move) return;
            var next = all[(Array.prototype.indexOf.call(all, document.activeElement) + move + all.length) % all.length];
            next.click();
            next.focus();
            e.preventDefault();
        });
        show();
        return node;
    },

    table: function (form, item) {
        var node = el('div', 'tf-table tf-wide'), settings = {};
        Object.keys(item).forEach(function (key) { settings[key] = item[key]; });
        settings.theme = form.options.theme;
        settings.dark = isDark(form.options.dark);
        settings.label = item.title || item.name;
        settings.flat = item.flat == null ? !(item.rows || []).some(function (r) { return r.hasChildren || (r.children && r.children.length); }) : item.flat;
        settings.onEvent = function (event) { event.name = item.name || ''; form.emit(event); };
        node.style.setProperty('--tf-rows', item.height || 5);
        node.tree = lib.HtmlTree.create(node, settings);
        return node;
    }
};

P.table = function (name) { return this.element(name).node.tree; };

P.destroy = function () {
    var self = this;
    this.close();
    document.removeEventListener('mousedown', this.onOutside);
    root.removeEventListener('resize', this.onResize);
    document.removeEventListener('keydown', this.onModality, true);
    document.removeEventListener('mousedown', this.onModality, true);
    Object.keys(this.elements).forEach(function (name) { if (self.elements[name].node.tree) self.elements[name].node.tree.destroy(); });
    this.root.parentNode.removeChild(this.root);
};

lib.HtmlForm = {
    create: function (host, options) { return new Form(host, options); },
    readDate: readDate, readNumber: readNumber, showDate: showDate
};
})(globalThis, lib);
export const HtmlForm = lib.HtmlForm;
export function createForm(host, options) { return HtmlForm.create(host, options); }
