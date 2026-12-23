/* Built from src/tree.js by scripts/build.mjs. */
import { HtmlMarkup } from './markup.js';
const lib = { HtmlMarkup };
/* A tree with columns in the look of a 1C form table. Only rows in sight are
 * in the page.
 *
 *   var tree = HtmlTree.create(element, {
 *       columns: [{name, title, width?, type?, align?, digits?}],   // type: text (default), markup, html, number, check
 *       rows: [{id, cells: {name: value}, children?: [...], hasChildren?, expanded?}],
 *       theme?: 'taxi' | 'v85', dark?, label?, flat?,        // dark: true, false or 'auto'; flat: a table, no room for branches
 *       marks?,           // a first column of boxes to mark rows with, as 8.5 shows it ('v85': only there); a row: {marked: true}
 *       onEvent(event)    // {type, id, column, ...}
 *   });
 *
 * Events: select; open (double click, Enter); link {ref}; check {value};
 * mark {value} - a row is marked, markAll {value} - all rows are, from the head;
 * expand - only for a row with hasChildren and no children yet, answered by
 * setChildren(id, rows). */
(function (root, lib) {
'use strict';

var OVERSCAN = 5, MIN_WIDTH = 40, uid = 0;

function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
}

function isDark(dark) {
    if (dark !== 'auto') return !!dark;
    return !!(root.matchMedia && root.matchMedia('(prefers-color-scheme: dark)').matches);
}

function hasMarks(options) { return options.marks === 'v85' ? options.theme === 'v85' : !!options.marks; }

function Tree(host, options) {
    var self = this;
    this.uid = 'tx' + (++uid);
    this.emit = options.onEvent || function () {};
    this.root = el('div', 'tx-tree');
    this.scroll = el('div', 'tx-scroll');
    this.scroll.tabIndex = 0;
    this.scroll.setAttribute('role', 'treegrid');
    this.head = el('div', 'tx-head');
    this.head.setAttribute('role', 'row');
    this.head.setAttribute('aria-rowindex', '1');
    this.canvas = el('div', 'tx-canvas');
    this.canvas.setAttribute('role', 'rowgroup');
    this.scroll.appendChild(this.head);
    this.scroll.appendChild(this.canvas);
    this.root.appendChild(this.scroll);
    host.appendChild(this.root);

    this.scroll.addEventListener('scroll', function () { self.paint(); });
    this.canvas.addEventListener('click', function (e) { self.onClick(e); });
    this.head.addEventListener('click', function (e) { if (e.target.closest('.tx-mk')) self.markAll(); });
    this.canvas.addEventListener('dblclick', function (e) { self.onDoubleClick(e); });
    this.scroll.addEventListener('keydown', function (e) { self.onKey(e); });
    this.head.addEventListener('mousedown', function (e) { self.onResizeStart(e); });
    this.onWindowResize = function () { self.paint(); };
    if (root.ResizeObserver) { this.observer = new ResizeObserver(this.onWindowResize); this.observer.observe(this.scroll); }
    else root.addEventListener('resize', this.onWindowResize);
    this.setOptions(options);
}

var P = Tree.prototype;

P.setOptions = function (options) {
    this.root.className = 'tx-tree ' + (options.theme === 'v85' ? 'tx-v85' : 'tx-taxi') + (isDark(options.dark) ? ' tx-dark' : '') + (options.flat ? ' tx-flat' : '') + (hasMarks(options) ? ' tx-marks' : '')
        + (options.disabled ? ' tx-off' : options.readOnly ? ' tx-view' : '');
    this.marks = hasMarks(options);
    this.readOnly = !!(options.readOnly || options.disabled);
    this.scroll.tabIndex = options.disabled ? -1 : 0;
    this.scroll.setAttribute('aria-disabled', String(!!options.disabled));
    this.scroll.setAttribute('aria-label', options.label || 'Дерево');
    this.columns = (options.columns || []).map(function (c) {
        return { name: c.name, title: c.title == null ? c.name : c.title, width: Math.max(MIN_WIDTH, Number(c.width) || 160),
            type: c.type || 'text', align: c.align || (c.type === 'number' ? 'right' : 'left'),
            digits: c.digits == null ? {} : { minimumFractionDigits: Number(c.digits), maximumFractionDigits: Number(c.digits) } };
    });
    this.scroll.setAttribute('aria-colcount', String(this.columns.length));
    this.column = 0;
    this.paintHead();
    this.setRows(options.rows || []);
};

P.setRows = function (rows) {
    this.nodes = Object.create(null);
    this.roots = this.adopt(rows, null);
    this.current = -1;
    this.currentId = null;
    this.scroll.scrollTop = 0;
    this.flatten();
};

/* Takes rows of the caller in as nodes of its own: the source is not changed. */
P.adopt = function (rows, parent) {
    var self = this, level = parent ? parent.level + 1 : 1;
    return rows.map(function (row) {
        var id = String(row.id), cells = {};
        if (self.nodes[id]) throw new Error('Повторяется id строки: ' + id);
        Object.keys(row.cells || {}).forEach(function (name) { cells[name] = row.cells[name]; });
        var node = { id: id, cells: cells, parent: parent, level: level, children: null,
            lazy: false, loading: false, expanded: !!row.expanded, marked: !!row.marked, runs: {} };
        self.nodes[id] = node;
        if (row.children && row.children.length) node.children = self.adopt(row.children, node);
        else if (row.hasChildren) { node.lazy = true; node.expanded = false; }
        return node;
    });
};

P.flatten = function () {
    var view = [], index = -1, currentId = this.currentId;
    (function walk(nodes) {
        for (var i = 0; i < nodes.length; i++) {
            if (nodes[i].id === currentId) index = view.length;
            view.push(nodes[i]);
            if (nodes[i].expanded && nodes[i].children) walk(nodes[i].children);
        }
    })(this.roots);
    this.view = view;
    this.current = index;
    this.rowHeight = parseFloat(getComputedStyle(this.root).getPropertyValue('--tx-row')) || 24;
    this.canvas.style.height = view.length * this.rowHeight + 'px';
    this.scroll.setAttribute('aria-rowcount', String(view.length + 1));
    this.repaint();
};

P.node = function (id) {
    var node = this.nodes[String(id)];
    if (!node) throw new Error('Нет строки с id: ' + id);
    return node;
};

P.setChildren = function (id, rows) {
    var self = this, node = this.node(id);
    (function forget(nodes) {
        (nodes || []).forEach(function (n) { forget(n.children); delete self.nodes[n.id]; });
    })(node.children);
    node.lazy = node.loading = false;
    node.children = rows.length ? this.adopt(rows, node) : null;
    node.expanded = !!node.children;
    if (this.currentId && !this.nodes[this.currentId]) this.currentId = node.id;
    this.flatten();
};

P.update = function (id, cells) {
    var node = this.node(id);
    Object.keys(cells).forEach(function (name) { node.cells[name] = cells[name]; });
    node.runs = {};
    this.repaint();
};

/* Shows and selects a row, opening its parents; no event: the host asked. */
P.select = function (id) {
    var node = this.node(id);
    for (var p = node.parent; p; p = p.parent) p.expanded = true;
    this.currentId = node.id;
    this.flatten();
    this.reveal();
};

P.toggle = function (node, expanded) {
    if (!node.children && !node.lazy) return;
    if (expanded == null) expanded = !node.expanded;
    if (node.lazy) {
        if (!expanded || node.loading) return;
        node.loading = true;
        this.repaint();
        this.emit({ type: 'expand', id: node.id });
        return;
    }
    node.expanded = expanded;
    /* A collapsed branch takes the selection to its root, as in 1C. */
    var inside = false;
    if (!expanded) for (var n = this.nodes[this.currentId]; n; n = n.parent) if (n.parent === node) inside = true;
    if (inside) this.currentId = node.id;
    this.flatten();
    if (inside) this.emit({ type: 'select', id: node.id, column: this.columns[this.column].name });
};

/* ---- Painting ---- */

P.applyWidths = function () {
    var last = this.columns.length - 1, total = 0;
    var tracks = this.columns.map(function (c, i) {
        total += c.width;
        return i === last ? 'minmax(' + c.width + 'px, 1fr)' : c.width + 'px';
    }).join(' ');
    this.root.style.setProperty('--tx-cols', tracks);
    total = this.marks ? 'calc(' + total + 'px + var(--tx-mark-col))' : total + 'px';
    this.head.style.minWidth = this.canvas.style.minWidth = total;
};

P.paintHead = function () {
    var self = this;
    this.head.textContent = '';
    this.columns.forEach(function (c, i) {
        var cell = el('div', 'tx-th');
        cell.setAttribute('role', 'columnheader');
        cell.setAttribute('aria-colindex', String(i + 1));
        cell.appendChild(el('span', 'tx-text', c.title));
        cell.title = c.title;
        var grip = el('span', 'tx-grip');
        grip.setAttribute('aria-hidden', 'true');
        grip.dataset.column = String(i);
        cell.appendChild(grip);
        self.head.appendChild(cell);
    });
    if (this.marks) this.head.appendChild(this.markBox('columnheader', 'Отметить все строки'));
    this.applyWidths();
};

/* The box is the last child of its row, so that cells keep their numbers; it is
 * placed at the left by the styles. */
P.markBox = function (role, label) {
    var cell = el('div', 'tx-mk'), box = el('span', 'tx-box');
    cell.setAttribute('role', role);
    box.setAttribute('role', 'checkbox');
    box.setAttribute('aria-label', label);
    cell.appendChild(box);
    return cell;
};

P.marked = function () {
    var nodes = this.nodes;
    return Object.keys(nodes).filter(function (id) { return nodes[id].marked; });
};

P.toggleMark = function (node) {
    node.marked = !node.marked;
    this.mark();
    this.emit({ type: 'mark', id: node.id, value: node.marked });
};

P.markAll = function () {
    var nodes = this.nodes, ids = Object.keys(nodes), value = this.marked().length < ids.length;
    ids.forEach(function (id) { nodes[id].marked = value; });
    this.mark();
    this.emit({ type: 'markAll', value: value });
};

function paintMark(row, state) {
    var box = row.querySelector('.tx-box');
    box.setAttribute('aria-checked', state === 'some' ? 'mixed' : String(!!state));
    box.className = 'tx-box' + (state === 'some' ? ' tx-some' : state ? ' tx-on' : '');
}

P.repaint = function () { this.first = this.last = -1; this.paint(); };

P.paint = function () {
    if (!this.view) return;
    var h = this.rowHeight, top = this.scroll.scrollTop, height = this.scroll.clientHeight;
    var first = Math.max(0, Math.floor(top / h) - OVERSCAN);
    var last = Math.min(this.view.length, Math.ceil((top + height) / h) + OVERSCAN);
    if (first === this.first && last === this.last) return;
    this.first = first;
    this.last = last;
    var part = document.createDocumentFragment();
    for (var i = first; i < last; i++) part.appendChild(this.row(i));
    this.canvas.textContent = '';
    this.canvas.appendChild(part);
    this.mark();
};

P.row = function (index) {
    var self = this, node = this.view[index], row = el('div', 'tx-row');
    row.style.top = index * this.rowHeight + 'px';
    row.dataset.index = String(index);
    row.setAttribute('role', 'row');
    row.setAttribute('aria-level', String(node.level));
    row.setAttribute('aria-rowindex', String(index + 2));
    if (node.children || node.lazy) row.setAttribute('aria-expanded', String(node.expanded));
    if (node.loading) row.setAttribute('aria-busy', 'true');
    this.columns.forEach(function (column, c) {
        var cell = el('div', 'tx-td tx-' + column.align);
        cell.id = self.uid + '-' + index + '-' + c;
        cell.dataset.column = String(c);
        cell.setAttribute('role', 'gridcell');
        cell.setAttribute('aria-colindex', String(c + 1));
        if (c === 0) {
            cell.style.paddingLeft = 'calc(var(--tx-pad) + ' + (node.level - 1) + ' * var(--tx-indent))';
            cell.appendChild(el('span', 'tx-twisty' + (node.loading ? ' tx-loading'
                : node.children || node.lazy ? (node.expanded ? ' tx-open' : ' tx-shut') : '')));
        }
        self.fill(cell, node, column);
        row.appendChild(cell);
    });
    if (this.marks) row.appendChild(this.markBox('gridcell', 'Отметить строку'));
    return row;
};

P.runs = function (node, column) {
    var value = node.cells[column.name];
    return node.runs[column.name] || (node.runs[column.name] = column.type === 'html'
        ? lib.HtmlMarkup.parseHtml(value) : lib.HtmlMarkup.parse(value));
};

P.fill = function (cell, node, column) {
    var value = node.cells[column.name];
    if (column.type === 'check') {
        if (value == null) return;
        var box = el('span', 'tx-check' + (value ? ' tx-checked' : ''));
        box.setAttribute('role', 'checkbox');
        box.setAttribute('aria-checked', String(!!value));
        box.setAttribute('aria-label', column.title);
        cell.appendChild(box);
        return;
    }
    var text = el('span', 'tx-text');
    if (column.type === 'markup' || column.type === 'html') {
        lib.HtmlMarkup.append(text, this.runs(node, column));
    } else if (column.type === 'number' && typeof value === 'number') text.textContent = value.toLocaleString('ru-RU', column.digits);
    else text.textContent = value == null ? '' : String(value);
    text.title = text.textContent;
    cell.appendChild(text);
};

/* The current row and cell: classes only, so that a click does not replace the
 * element under the mouse before its double click. */
P.mark = function () {
    var rows = this.canvas.children, active = '';
    for (var i = 0; i < rows.length; i++) {
        var on = Number(rows[i].dataset.index) === this.current;
        rows[i].classList.toggle('tx-current', on);
        rows[i].setAttribute('aria-selected', String(on));
        if (this.marks) {
            var marked = this.view[Number(rows[i].dataset.index)].marked;
            rows[i].classList.toggle('tx-marked', marked);
            paintMark(rows[i], marked);
        }
        for (var c = 0; c < rows[i].children.length; c++) {
            var cell = on && c === this.column;
            rows[i].children[c].classList.toggle('tx-cell', cell);
            if (cell) active = rows[i].children[c].id;
        }
    }
    if (this.marks) {
        var count = this.marked().length;
        paintMark(this.head, count && (count === Object.keys(this.nodes).length || 'some'));
    }
    if (active) this.scroll.setAttribute('aria-activedescendant', active);
    else this.scroll.removeAttribute('aria-activedescendant');
};

P.reveal = function () {
    if (this.current < 0) return;
    var h = this.rowHeight, top = this.current * h, room = this.scroll.clientHeight - this.head.offsetHeight;
    if (top < this.scroll.scrollTop) this.scroll.scrollTop = top;
    else if (top + h > this.scroll.scrollTop + room) this.scroll.scrollTop = top + h - room;
    var left = 0, width = this.columns[this.column].width;
    for (var i = 0; i < this.column; i++) left += this.columns[i].width;
    if (left < this.scroll.scrollLeft) this.scroll.scrollLeft = left;
    else if (left + width > this.scroll.scrollLeft + this.scroll.clientWidth)
        this.scroll.scrollLeft = Math.min(left, left + width - this.scroll.clientWidth);
    this.paint();
};

/* ---- Mouse and keyboard ---- */

P.go = function (index, column) {
    if (!this.view.length) return;
    index = Math.max(0, Math.min(this.view.length - 1, index));
    column = Math.max(0, Math.min(this.columns.length - 1, column));
    var changed = index !== this.current;
    this.current = index;
    this.column = column;
    this.currentId = this.view[index].id;
    this.mark();
    this.reveal();
    if (changed) this.emit({ type: 'select', id: this.currentId, column: this.columns[column].name });
};

P.check = function (node, column) {
    if (this.readOnly || column.type !== 'check' || node.cells[column.name] == null) return;
    var value = !node.cells[column.name], cells = {};
    cells[column.name] = value;
    this.update(node.id, cells);
    this.emit({ type: 'check', id: node.id, column: column.name, value: value });
};

function hit(target) {
    var cell = target.closest('.tx-td');
    return cell && { index: Number(cell.parentNode.dataset.index), column: Number(cell.dataset.column) };
}

P.onClick = function (e) {
    var mark = e.target.closest('.tx-mk');
    if (mark) {
        var index = Number(mark.parentNode.dataset.index);
        this.go(index, this.column);
        this.toggleMark(this.view[index]);
        return;
    }
    var at = hit(e.target);
    if (!at) return;
    var node = this.view[at.index], column = this.columns[at.column], link = e.target.closest('.tx-link');
    if (e.target.classList.contains('tx-twisty') && (node.children || node.lazy)) { this.toggle(node); return; }
    this.go(at.index, at.column);
    if (link) this.emit({ type: 'link', id: node.id, column: column.name, ref: link.dataset.ref });
    else if (e.target.classList.contains('tx-check')) this.check(node, column);
};

P.onDoubleClick = function (e) {
    var at = hit(e.target);
    if (!at || /tx-(twisty|check|link)/.test(e.target.className)) return;
    this.emit({ type: 'open', id: this.view[at.index].id, column: this.columns[at.column].name });
};

P.onKey = function (e) {
    if (e.altKey || e.metaKey || !this.columns.length) return;
    var node = this.view[this.current], column = this.columns[this.column];
    var page = Math.max(1, Math.floor((this.scroll.clientHeight - this.head.offsetHeight) / this.rowHeight) - 1);
    switch (e.key) {
    case 'ArrowDown': this.go(this.current + 1, this.column); break;
    case 'ArrowUp': this.go(this.current - 1, this.column); break;
    case 'PageDown': this.go(this.current + page, this.column); break;
    case 'PageUp': this.go(this.current - page, this.column); break;
    case 'Home': this.go(0, this.column); break;
    case 'End': this.go(this.view.length - 1, this.column); break;
    case 'ArrowRight':
        if (!node) return;
        if ((node.children || node.lazy) && !node.expanded && (this.column === 0 || e.ctrlKey)) this.toggle(node, true);
        else this.go(this.current, this.column + 1);
        break;
    case 'ArrowLeft':
        if (!node) return;
        if (this.column > 0 && !e.ctrlKey) this.go(this.current, this.column - 1);
        else if (node.children && node.expanded) this.toggle(node, false);
        else if (node.parent) this.go(this.view.indexOf(node.parent), this.column);
        break;
    case 'Enter':
        if (!node) return;
        var link = (column.type === 'markup' || column.type === 'html')
            && this.runs(node, column).filter(function (run) { return run.link != null; })[0];
        this.emit(link ? { type: 'link', id: node.id, column: column.name, ref: link.link }
            : { type: 'open', id: node.id, column: column.name });
        break;
    case ' ':
        if (!node) break;
        if (this.marks && column.type !== 'check') this.toggleMark(node);
        else this.check(node, column);
        break;
    default: return;
    }
    e.preventDefault();
};

P.onResizeStart = function (e) {
    if (e.button !== 0 || !e.target.classList.contains('tx-grip')) return;
    var self = this, column = this.columns[Number(e.target.dataset.column)], from = e.clientX;
    /* The last column is stretched: the drag starts from the width it shows. */
    var width = e.target.parentNode.offsetWidth;
    function move(ev) { column.width = Math.max(MIN_WIDTH, width + ev.clientX - from); self.applyWidths(); }
    function up() { document.removeEventListener('mousemove', move); document.removeEventListener('mouseup', up); }
    document.addEventListener('mousemove', move);
    document.addEventListener('mouseup', up);
    e.preventDefault();
};

P.destroy = function () {
    if (this.observer) this.observer.disconnect();
    else root.removeEventListener('resize', this.onWindowResize);
    this.root.parentNode.removeChild(this.root);
};

lib.HtmlTree = { create: function (host, options) { return new Tree(host, options); } };
})(globalThis, lib);
export const HtmlTree = lib.HtmlTree;
export function createTree(host, options) { return HtmlTree.create(host, options); }
