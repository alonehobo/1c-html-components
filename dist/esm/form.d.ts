import type { Theme, Tree, TreeEvent, TreeSettings } from './tree.js';

export type ChoiceValue = string | number | boolean;

/** A value, or a value and its presentation. */
export type Choice = ChoiceValue | readonly [value: ChoiceValue, text: string];

/** The name of a picture of the set, or a picture as a data: address. */
export type Icon = 'list' | 'choice' | 'clear' | 'open' | 'calendar' | 'prev' | 'next' | 'minus' | 'plus' | 'edit' | 'refresh'
    | 'add' | 'delete' | 'search' | 'print' | 'save' | `data:image/${string}`;

interface AnyItem {
    /** Unique in the form; set, get and events use it. */
    name?: string;
    title?: string;
    hidden?: boolean;
}

interface Control extends AnyItem {
    disabled?: boolean;
    /** Pixels. */
    width?: number;
}

interface Field extends Control {
    readOnly?: boolean;
    required?: boolean;
}

export interface InputItem extends Field {
    type: 'input' | 'password';
    value?: string | null;
    hint?: string;
    buttons?: readonly ('list' | 'choice' | 'clear' | 'open')[];
    /** For the button 'list'. */
    choices?: readonly Choice[];
}

export interface TextItem extends Field {
    type: 'text';
    value?: string | null;
    hint?: string;
    /** Height in lines, 3 by default. */
    rows?: number;
}

export interface SelectItem extends Field {
    type: 'select';
    value?: ChoiceValue | null;
    hint?: string;
    choices?: readonly Choice[];
}

export interface NumberItem extends Field {
    type: 'number';
    value?: number | null;
    hint?: string;
    /** Digits after the point. */
    digits?: number;
    min?: number;
    max?: number;
    step?: number;
    buttons?: readonly 'spin'[];
}

export interface DateItem extends Field {
    type: 'date';
    /** 'yyyy-mm-dd', '' - empty. */
    value?: string | null;
    hint?: string;
}

export interface CalendarItem extends Control {
    type: 'calendar';
    /** 'yyyy-mm-dd'. */
    value?: string | null;
    /** How many months to show, 1 by default. */
    months?: number;
    readOnly?: boolean;
}

export interface LabelItem extends Field {
    type: 'label';
    /** Markup, see HtmlMarkup. */
    value?: string | null;
}

export interface CheckItem extends Control {
    type: 'check' | 'switch';
    value?: boolean | null;
    readOnly?: boolean;
}

export interface RadioItem extends Field {
    type: 'radio' | 'tumbler';
    value?: ChoiceValue | null;
    choices?: readonly Choice[];
}

export interface ProgressItem extends Field {
    type: 'progress';
    value: number;
    /** 0 by default. */
    min?: number;
    /** 100 by default. */
    max?: number;
}

export interface SliderItem extends Field {
    type: 'slider';
    value?: number | null;
    /** 0 by default. */
    min?: number;
    /** 100 by default. */
    max?: number;
    step?: number;
}

interface AnyButton extends Control {
    /** With iconOnly it is the tooltip. */
    title: string;
    icon?: Icon;
    iconOnly?: boolean;
    default?: boolean;
    /** Looks like a hyperlink. */
    link?: boolean;
}

export interface ButtonItem extends AnyButton {
    type: 'button';
}

export interface MenuEntry {
    /** The name in the event 'click'. */
    name?: string;
    title: string;
    icon?: Icon;
    disabled?: boolean;
}

export interface MenuItem extends AnyButton {
    type: 'menu';
    items?: readonly MenuEntry[];
}

/** Joined buttons, a command bar, a row. */
export interface RowItem extends AnyItem {
    type: 'buttons' | 'bar' | 'row';
    items: readonly FormItem[];
}

export interface GroupItem extends AnyItem {
    type: 'group';
    /** 'none' by default. */
    look?: 'none' | 'weak' | 'normal' | 'strong';
    /** Needs a title. */
    collapsible?: boolean;
    collapsed?: boolean;
    items?: readonly FormItem[];
}

export interface FormPage {
    name: string;
    title: string;
    items?: readonly FormItem[];
}

export interface PagesItem extends AnyItem {
    type: 'pages';
    /** The name of the open page, the first one by default. */
    value?: string | null;
    pages: readonly FormPage[];
}

export interface TableItem extends Control, TreeSettings {
    type: 'table';
    /** Height in rows, 5 by default. */
    height?: number;
    disabled?: boolean;
}

export type FormItem = InputItem | TextItem | SelectItem | NumberItem | DateItem | CalendarItem | LabelItem | CheckItem | RadioItem
    | ProgressItem | SliderItem | ButtonItem | MenuItem | RowItem | GroupItem | PagesItem | TableItem;

type Changes<Item> = Item extends unknown ? Partial<Omit<Item, 'type' | 'name'>> : never;

/** Options of an element to change: any but its type and name. */
export type FormItemChanges = Changes<FormItem>;

/** `id` is the name of the element, in events of a table - the id of a row (and there is `column`). */
export type FormEvent =
    | { type: 'change'; name: string; id: string; value: ChoiceValue }
    /** A button or an entry of a menu. */
    | { type: 'click'; name: string; id: string }
    /** The buttons of a field. */
    | { type: 'choice' | 'open'; name: string; id: string; value?: string | null }
    | { type: 'link'; name: string; id: string; ref: string }
    /** Another page is open: its name. */
    | { type: 'page'; name: string; id: string; value: string }
    /** A group is folded (false) or unfolded (true). */
    | { type: 'toggle'; name: string; id: string; value: boolean }
    /** Events of a table. */
    | (TreeEvent & { name: string });

export interface FormOptions {
    /** The form keeps the elements and writes their new values into them. */
    items: readonly FormItem[];
    theme?: Theme;
    /** 'auto' - as the system has it. */
    dark?: boolean | 'auto';
    onEvent?: (event: FormEvent) => void;
}

export interface Form {
    /** Changes an element, without an event. */
    set(name: string, changes: FormItemChanges): void;
    /** The value of an element. */
    get(name: string): ChoiceValue | null | undefined;
    /** The tree of an element of the type 'table'. After set of this element take it again. */
    table(name: string): Tree;
    destroy(): void;
}

export declare const HtmlForm: {
    create(host: Element | DocumentFragment, options: FormOptions): Form;
    /** '18.12.2026', '18.12', '18122026' to 'yyyy-mm-dd'; '' - empty, undefined - not a date. */
    readDate(text: string): string | undefined;
    /** '1 500,25' to a number; 0 - empty, undefined - not a number. */
    readNumber(text: string, digits?: number): number | undefined;
    /** 'yyyy-mm-dd' to 'dd.mm.yyyy'. */
    showDate(text: string | null | undefined): string;
};

export declare function createForm(host: Element | DocumentFragment, options: FormOptions): Form;
export {};
