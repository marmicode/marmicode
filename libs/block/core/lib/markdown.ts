import { lexer, Token, Tokens } from 'marked';

export type MarkdownToken = (
  | Token
  /* @todo @hack remove this hack once
   * https://github.com/DefinitelyTyped/DefinitelyTyped/pull/50508 is merged */
  | {
      type: 'list';
      raw: string;
      ordered: boolean;
      start: boolean;
      loose: boolean;
      items: MarkdownTokens.ListItem[];
    }
) & /* @todo remove this hack once the typing is fixed.
 * Cf. https://github.com/DefinitelyTyped/DefinitelyTyped/issues/48891 */ {
  tokens?: MarkdownToken[];
};

// eslint-disable-next-line @typescript-eslint/no-namespace
export namespace MarkdownTokens {
  export type Blockquote = Tokens.Blockquote;
  export type Code = Tokens.Code;
  export type Codespan = Tokens.Codespan;
  export type Em = Tokens.Em;
  export type Heading = Tokens.Heading;
  export type Link = Tokens.Link;
  export type List = Tokens.List;
  export type ListItem = Tokens.ListItem;
  export type Media = Tokens.Image;
  export type Paragraph = Tokens.Paragraph;
  export type Strong = Tokens.Strong;
  export type Text = Tokens.Text;
}

export enum MarkdownTokenType {
  Blockquote = 'blockquote',
  Code = 'code',
  Codespan = 'codespan',
  Emphasis = 'em',
  Heading = 'heading',
  HorizontalRule = 'hr',
  Link = 'link',
  List = 'list',
  ListItem = 'list_item',
  Media = 'image',
  Paragraph = 'paragraph',
  Space = 'space',
  Strong = 'strong',
  Text = 'text',
}

/**
 * @hack stupid hack because there is a `Tokens.Def` type
 * that doesn't have a type.
 */
export function getMarkdownTokenType(token: MarkdownToken) {
  return 'type' in token ? token.type : null;
}

export function parseMarkdown(text: string): MarkdownToken[] {
  return lexer(text);
}

export function getMarkdownLinks(tokens: MarkdownToken[]): string[] {
  return tokens
    .map((token) => {
      if (_isMarkdownTokenLink(token)) {
        return [token.href];
      }

      if (_isMarkdownTokenList(token)) {
        return getMarkdownLinks(token.items);
      }

      if ('tokens' in token) {
        return getMarkdownLinks(token.tokens!);
      }

      return [];
    })
    .reduce((acc, links) => [...acc, ...links], []);
}

export function _isMarkdownTokenList(
  token: MarkdownToken,
): token is MarkdownTokens.List {
  return getMarkdownTokenType(token) === MarkdownTokenType.List;
}

export function _isMarkdownTokenLink(
  token: MarkdownToken,
): token is MarkdownTokens.Link {
  return getMarkdownTokenType(token) === MarkdownTokenType.Link;
}

export type MarkdownHeadingToken = MarkdownTokens.Heading & {
  tokens?: MarkdownToken[];
  /** Unique in its document, set by `setMarkdownHeadingIds`. */
  id?: string;
};

/**
 * Id of a heading, so that a table of contents can link to the rendered heading:
 * the one `setMarkdownHeadingIds` set, its slug otherwise (e.g. "Set it up" => "set-it-up").
 */
export function getMarkdownHeadingId(token: MarkdownHeadingToken): string {
  return token.id ?? _getMarkdownHeadingSlug(token);
}

/**
 * Copies the top-level heading tokens with an `id` unique in the document,
 * like GitHub: "Example", "Example" => "example", "example-1".
 * Headings without letters or digits (e.g. emoji only) become "section".
 */
export function setMarkdownHeadingIds(
  tokens: MarkdownToken[],
): MarkdownToken[] {
  const usedIds = new Set<string>();
  return tokens.map((token) => {
    if (getMarkdownTokenType(token) !== MarkdownTokenType.Heading) {
      return token;
    }
    const heading = token as MarkdownHeadingToken;
    const slug = _getMarkdownHeadingSlug(heading) || 'section';
    let id = slug;
    for (let suffix = 1; usedIds.has(id); suffix++) {
      id = `${slug}-${suffix}`;
    }
    usedIds.add(id);
    const headingWithId: MarkdownHeadingToken = { ...heading, id };
    return headingWithId;
  });
}

function _getMarkdownHeadingSlug(token: MarkdownHeadingToken): string {
  return getMarkdownHeadingText(token)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Plain text of a heading, without its inline markdown (e.g. "Using `inject`" => "Using inject").
 */
export function getMarkdownHeadingText(token: MarkdownHeadingToken): string {
  return (
    _getPlainText(token.tokens ?? [])
      .replace(/\s+/g, ' ')
      .trim() || token.text
  );
}

function _getPlainText(tokens: MarkdownToken[]): string {
  return tokens
    .map((token) => {
      if (token.tokens != null && token.tokens.length > 0) {
        return _getPlainText(token.tokens);
      }
      /* `text` is HTML-escaped (e.g. `&#39;`): use `raw`, without the markdown syntax. */
      const raw = 'raw' in token ? token.raw : '';
      /* `escape`, `br` and `html` are not in `MarkdownTokenType`, which lists the rendered types. */
      switch (getMarkdownTokenType(token) as string | null) {
        case MarkdownTokenType.Codespan:
          return raw.replace(/^`+\s?|\s?`+$/g, '');
        /* "\*" => "*" */
        case 'escape':
          return raw.slice(1);
        case 'br':
          return ' ';
        /* Images (e.g. logos) and HTML tags are not part of the title. */
        case 'html':
        case MarkdownTokenType.Media:
          return '';
        default:
          return raw;
      }
    })
    .join('');
}
