import type { TextSource } from './markup.js';

export type Theme = 'taxi' | 'v85';

export interface TreeColumn {
    name: string;
    /** The name by default. */
    title?: string;
    /** Pixels, 160 by default. */
    width?: number;
    /** 'text' by default. */
    type?: 'text' | 'markup' | 'html' | 'number' | 'check';
    /** 'right' for numbers, 'left' for the rest by default. */
    align?: 'left' | 'right' | 'center';
    /** Digits after the point of a number. */
    digits?: number;
}

/** Values by names of columns. */
export interface TreeCells {
    [column: string]: TextSource;
}

export interface TreeRow {
    /** Unique in the whole tree. Events give it as a string. */
    id: string | number;
    cells?: TreeCells;
    children?: readonly TreeRow[];
    /** Without children: they are asked for by the event 'expand' and given by setChildren. */
    hasChildren?: boolean;
    expanded?: boolean;
    marked?: boolean;
}

/** What a tree and a table of a form have in common. */
export interface TreeSettings {
    columns: readonly TreeColumn[];
    rows?: readonly TreeRow[];
    /** A table: no room for branches. */
    flat?: boolean;
    /** A column of boxes to mark rows with; 'v85' - only in the look of 8.5. */
    marks?: boolean | 'v85';
    disabled?: boolean;
    readOnly?: boolean;
}

export interface TreeOptions extends TreeSettings {
    theme?: Theme;
    /** 'auto' - as the system has it. */
    dark?: boolean | 'auto';
    /** The name for screen readers. */
    label?: string;
    onEvent?: (event: TreeEvent) => void;
}

export type TreeEvent =
    /** Another row is current. */
    | { type: 'select'; id: string; column: string }
    /** Double click or Enter. */
    | { type: 'open'; id: string; column: string }
    | { type: 'link'; id: string; column: string; ref: string }
    | { type: 'check'; id: string; column: string; value: boolean }
    /** A row with hasChildren is opened: answer with setChildren. */
    | { type: 'expand'; id: string }
    | { type: 'mark'; id: string; value: boolean }
    /** The box in the head: all rows. */
    | { type: 'markAll'; value: boolean };

export interface Tree {
    /** Replaces all the options and rows; onEvent stays as it was given to createTree. */
    setOptions(options: Omit<TreeOptions, 'onEvent'>): void;
    setRows(rows: readonly TreeRow[]): void;
    setChildren(id: string | number, rows: readonly TreeRow[]): void;
    /** Changes the given cells of a row, without an event. */
    update(id: string | number, cells: TreeCells): void;
    /** Makes a row current and shows it, without an event. */
    select(id: string | number): void;
    /** Ids of the marked rows. */
    marked(): string[];
    destroy(): void;
}

export declare const HtmlTree: {
    create(host: Element | DocumentFragment, options: TreeOptions): Tree;
};

export declare function createTree(host: Element | DocumentFragment, options: TreeOptions): Tree;
