/** A piece of formatted text. */
export interface TextRun {
    text: string;
    bold: boolean;
    italic: boolean;
    underline: boolean;
    /** A CSS colour, '' - none. */
    color: string;
    /** The reference of a link, null - not a link. */
    link: string | null;
}

/** What may be given as text: it is turned into a string, null and undefined into ''. */
export type TextSource = string | number | boolean | null | undefined;

export declare const HtmlMarkup: {
    /** Reads the short markup: `<b>`, `<i>`, `<u>`, `<color #008000>`, `<link id>`, closed by `</>`. */
    parse(value: TextSource): TextRun[];
    /** Reads HTML of a 1C formatted document: only text, style, colour and links are taken. */
    parseHtml(value: TextSource): TextRun[];
    /** Text to be put into markup: its brackets stay brackets. */
    escape(value: TextSource): string;
    /** Writes runs into an element as text. */
    append(parent: Element | DocumentFragment, runs: readonly (Pick<TextRun, 'text'> & Partial<TextRun>)[]): void;
};
