/* Compiled by types.test.mjs, never run. Every @ts-expect-error is a mistake the types must catch. */
import { createForm, createTree, HtmlForm, HtmlMarkup, HtmlTree } from '1c-html-components';
import type { Form, FormEvent, FormItem, TextRun, Tree, TreeEvent, TreeRow } from '1c-html-components';
import { createTree as fromTree } from '1c-html-components/tree';
import { createForm as fromForm } from '1c-html-components/form';
import { HtmlMarkup as fromMarkup } from '1c-html-components/markup';
import '1c-html-components/form.css';
import '1c-html-components/tree.css';

const host = document.createElement('div');
const rows: TreeRow[] = [{ id: 1, expanded: true, cells: { name: 'Стол', sum: 5, ok: true }, children: [{ id: '2', hasChildren: true }] }];
const tree: Tree = createTree(host, {
    columns: [{ name: 'name', width: 200 }, { name: 'sum', type: 'number', digits: 2 }, { name: 'ok', type: 'check', align: 'center' }],
    rows, theme: 'v85', dark: 'auto', marks: 'v85',
    onEvent(event: TreeEvent) {
        if (event.type === 'link') event.ref.trim();
        if (event.type === 'check') tree.update(event.id, { [event.column]: !event.value });
        if (event.type === 'expand') tree.setChildren(event.id, []);
        // @ts-expect-error the event of all rows has no row
        if (event.type === 'markAll') event.id;
    }
});
tree.setRows(rows);
tree.marked().join();
HtmlTree.create(host.attachShadow({ mode: 'open' }), { columns: [] }).destroy();

const form: Form = createForm(host, {
    items: [
        { type: 'select', name: 'Цена', choices: [['1', 'Розничная'], 'Оптовая'], value: '1' },
        { type: 'group', look: 'weak', items: [{ type: 'button', name: 'ОК', title: 'ОК', icon: 'save' }] },
        { type: 'table', name: 'Таблица', height: 3, columns: [{ name: 'a' }], rows }
    ],
    onEvent(event: FormEvent) {
        if (event.type === 'change') event.value.toString();
        if (event.type === 'toggle') { const open: boolean = event.value; void open; }
        if (event.type === 'select') event.column.trim();
        event.name.trim();
    }
});
form.set('Цена', { value: '2', readOnly: true });
form.set('Таблица', { rows: [] });
form.table('Таблица').select(1);
const date: string | undefined = HtmlForm.readDate('18.12.2026');
const runs: TextRun[] = HtmlMarkup.parse('<b>x</>');
HtmlMarkup.append(host, [...runs, { text: 'y', bold: true }]);
void [date, fromTree, fromForm, fromMarkup];

// @ts-expect-error the page may have no such element
createTree(document.getElementById('root'), { columns: [] });
// @ts-expect-error no such type of a column
createTree(host, { columns: [{ name: 'a', type: 'money' }] });
// @ts-expect-error no such option
createTree(host, { columns: [], onevent() {} });
// @ts-expect-error no such type of an element
const unknown: FormItem = { type: 'combo' };
// @ts-expect-error a number has no choices
const number: FormItem = { type: 'number', choices: [] };
// @ts-expect-error the value of a flag is boolean
const check: FormItem = { type: 'check', value: 'да' };
// @ts-expect-error no such picture
const icon: FormItem = { type: 'button', title: 'a', icon: 'pencil' };
// @ts-expect-error a group cannot be disabled
const group: FormItem = { type: 'group', disabled: true };
// @ts-expect-error a misspelt option
form.set('Цена', { readonly: true });
// @ts-expect-error no such method
form.table('Таблица').refresh();
void [unknown, number, check, icon, group];
