/* The page inside an HTML document field.
 *
 * 1C -> page: the options are JSON in <script id="taxi-options">: items make a
 * form (TaxiForm), columns and rows a tree alone (TaxiTree). Later calls go
 * through Документ.defaultView.Taxi: setRows, setChildren, update, select for a
 * tree; set(name, json), get(name) and table(name).setRows... for a form. Rows,
 * cells and options are JSON strings.
 * page -> 1C: every event is a click on a hidden button of its own, which
 * raises ПриНажатии; its fields are the button's attributes data-type, data-name,
 * data-id, data-column, data-ref, data-value (not JSON: the web client cannot parse it).
 * A button per event, because 1C may handle them later than the page raises them. */
(function () {
'use strict';
var KEEP = 100;
var outbox = document.getElementById('taxi-outbox');

function send(event) {
    var button = document.createElement('button');
    button.type = 'button';
    button.tabIndex = -1;
    Object.keys(event).forEach(function (name) { button.setAttribute('data-' + name, String(event[name])); });
    outbox.appendChild(button);
    while (outbox.childNodes.length > KEEP) outbox.removeChild(outbox.firstChild);
    button.click();
}

var options = JSON.parse(document.getElementById('taxi-options').textContent);
options.onEvent = send;
function remote(tree) {
    return {
        tree: tree,
        setRows: function (json) { tree.setRows(JSON.parse(json)); },
        setChildren: function (id, json) { tree.setChildren(id, JSON.parse(json)); },
        update: function (id, json) { tree.update(id, JSON.parse(json)); },
        select: function (id) { tree.select(id); },
        marked: function () { return JSON.stringify(tree.marked()); }
    };
}

var host = document.getElementById('taxi-host');
if (options.items) {
    var form = window.TaxiForm.create(host, options);
    window.Taxi = {
        form: form,
        set: function (name, json) { form.set(name, JSON.parse(json)); },
        get: function (name) { return form.get(name); },
        table: function (name) { return remote(form.table(name)); }
    };
} else window.Taxi = remote(window.TaxiTree.create(host, options));
})();
