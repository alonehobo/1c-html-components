import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const home = fileURLToPath(new URL('..', import.meta.url));
const read = (name) => fs.readFileSync(path.join(home, name), 'utf8');
const names = (text) => [...text.matchAll(/'([\w-]+)'/g)].map((m) => m[1]).sort();
const ts = await import('typescript').then((m) => m.default, () => null);

test('the types know every element and every picture of the form', () => {
    const source = read('src/form.js'), types = read('types/form.d.ts');
    const keys = (text) => [...text.matchAll(/^ {4}'?(\w+)'?:/gm)].map((m) => m[1]).sort();
    const block = (name) => new RegExp(`var ${name} = \\{([\\s\\S]*?)\\n\\};`).exec(source)[1];
    assert.deepEqual([...types.matchAll(/^ {4}type: (.*);$/gm)].flatMap((m) => names(m[1])).sort(), keys(block('MAKE')));
    assert.deepEqual(names(/type Icon = ([^`]*)/.exec(types)[1]), keys(block('ICONS')));
});

test('the declared objects have the members of the real ones', async () => {
    const lib = await import('../dist/esm/index.js');
    for (const [name, file] of [['HtmlMarkup', 'markup'], ['HtmlTree', 'tree'], ['HtmlForm', 'form']]) {
        const body = new RegExp(`const ${name}: \\{([\\s\\S]*?)\\n\\};`).exec(read(`types/${file}.d.ts`))[1];
        assert.deepEqual([...body.matchAll(/^ {4}(\w+)\(/gm)].map((m) => m[1]).sort(), Object.keys(lib[name]).sort(), name);
    }
    for (const [name, file] of [['Tree', 'tree'], ['Form', 'form']]) {
        const body = new RegExp(`interface ${name} \\{([\\s\\S]*?)\\n\\}`).exec(read(`types/${file}.d.ts`))[1];
        for (const [, method] of body.matchAll(/^ {4}(\w+)\(/gm))
            assert.ok(read(`src/${file}.js`).includes(`\nP.${method} = function`), `${name}.${method}`);
    }
});

/* A project of its own with the package in node_modules, as a user has it. */
test('a TypeScript project compiles against the package', { skip: !ts && 'typescript is not installed' }, () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'html-components-types-'));
    try {
        const pack = path.join(dir, 'node_modules', '1c-html-components');
        fs.cpSync(path.join(home, 'dist', 'esm'), path.join(pack, 'dist', 'esm'), { recursive: true });
        fs.copyFileSync(path.join(home, 'package.json'), path.join(pack, 'package.json'));
        fs.writeFileSync(path.join(dir, 'package.json'), '{"type":"module"}');
        fs.copyFileSync(path.join(home, 'tests', 'types.fixture.ts'), path.join(dir, 'use.ts'));
        fs.writeFileSync(path.join(dir, 'demo.ts'), "import type { FormItem } from '1c-html-components';\n"
            + `export const demo: Record<string, FormItem[]> = ${read('demo/form.json')};\n`);
        for (const [module, moduleResolution] of [['ESNext', 'Bundler'], ['NodeNext', 'NodeNext']]) {
            const program = ts.createProgram([path.join(dir, 'use.ts'), path.join(dir, 'demo.ts')], {
                strict: true, noEmit: true, types: [], noUncheckedSideEffectImports: true, target: ts.ScriptTarget.ES2022,
                module: ts.ModuleKind[module], moduleResolution: ts.ModuleResolutionKind[moduleResolution] });
            const errors = ts.getPreEmitDiagnostics(program).map((d) => {
                const at = d.file && d.start != null ? d.file.getLineAndCharacterOfPosition(d.start).line + 1 : 0;
                return `${d.file ? path.basename(d.file.fileName) : ''}:${at} ${ts.flattenDiagnosticMessageText(d.messageText, ' ')}`;
            });
            assert.deepEqual(errors, [], moduleResolution);
        }
    } finally { fs.rmSync(dir, { recursive: true, force: true }); }
});
