import { Extension } from "@tiptap/react";
import { Node } from "@tiptap/pm/model";
import { EditorState, Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    search: {
      setSearch: (query: string, matchCase: boolean) => ReturnType;
      /** Move by a number of matches, wrapping around at the ends */
      moveSearch: (step: number) => ReturnType;
      replaceMatch: (replacement: string) => ReturnType;
      replaceAllMatches: (replacement: string) => ReturnType;
    };
  }
}

interface Match {
  from: number;
  to: number;
}

interface SearchState {
  query: string;
  matchCase: boolean;
  matches: Match[];
  /** The highlighted match */
  index: number;
}

type SearchMeta = Partial<Pick<SearchState, "query" | "matchCase" | "index">> & {
  /** Highlight the first match at or after this position */
  after?: number;
};

const searchKey = new PluginKey<SearchState>("search");
const emptyState: SearchState = {
  query: "",
  matchCase: false,
  matches: [],
  index: 0,
};

export const getSearchState = (state: EditorState) =>
  searchKey.getState(state) ?? emptyState;

const findMatches = (doc: Node, query: string, matchCase: boolean) => {
  const matches: Match[] = [];
  if (!query) return matches;

  const escaped = query.replace(/[.*+?^${}()|[\]\\/]/g, "\\$&");
  const pattern = new RegExp(escaped, matchCase ? "gu" : "giu");

  doc.descendants((node, pos) => {
    if (!node.isTextblock) return true;
    // One character for each non-text node, so offsets match positions
    const text = node.textBetween(0, node.content.size, undefined, "\ufffc");
    for (const match of text.matchAll(pattern)) {
      const from = pos + 1 + match.index;
      matches.push({ from, to: from + match[0].length });
    }
    return false;
  });

  return matches;
};

const firstAfter = (matches: Match[], pos: number) =>
  Math.max(
    0,
    matches.findIndex(({ from }) => from >= pos)
  );

export const SearchExtension = Extension.create({
  name: "search",
  addCommands() {
    return {
      setSearch:
        (query, matchCase) =>
        ({ tr, dispatch }) => {
          const meta: SearchMeta = { query, matchCase, after: tr.selection.from };
          dispatch?.(tr.setMeta(searchKey, meta));
          return true;
        },
      moveSearch:
        (step) =>
        ({ tr, state, dispatch }) => {
          const { matches, index } = getSearchState(state);
          if (matches.length === 0) return false;
          const next = (index + step + matches.length) % matches.length;
          dispatch?.(tr.setMeta(searchKey, { index: next } as SearchMeta));
          return true;
        },
      replaceMatch:
        (replacement) =>
        ({ tr, state, dispatch }) => {
          const { matches, index } = getSearchState(state);
          const match = matches[index];
          if (!match) return false;
          if (dispatch) {
            tr.insertText(replacement, match.from, match.to);
            // Skip the new text, in case it contains the search text
            const meta: SearchMeta = { after: match.from + replacement.length };
            tr.setMeta(searchKey, meta);
          }
          return true;
        },
      replaceAllMatches:
        (replacement) =>
        ({ tr, state, dispatch }) => {
          const { matches } = getSearchState(state);
          if (matches.length === 0) return false;
          if (dispatch) {
            // From the end, so earlier positions stay correct
            for (const { from, to } of [...matches].reverse()) {
              tr.insertText(replacement, from, to);
            }
          }
          return true;
        },
    };
  },
  addProseMirrorPlugins() {
    return [
      new Plugin<SearchState>({
        key: searchKey,
        state: {
          init: () => emptyState,
          apply(tr, value) {
            const meta = tr.getMeta(searchKey) as SearchMeta | undefined;
            if (!meta && (!tr.docChanged || !value.query)) return value;

            const query = meta?.query ?? value.query;
            const matchCase = meta?.matchCase ?? value.matchCase;
            const isStale =
              tr.docChanged ||
              query !== value.query ||
              matchCase !== value.matchCase;
            const matches = isStale
              ? findMatches(tr.doc, query, matchCase)
              : value.matches;
            const index =
              meta?.after !== undefined
                ? firstAfter(matches, meta.after)
                : (meta?.index ?? value.index);

            return {
              query,
              matchCase,
              matches,
              index: Math.max(0, Math.min(index, matches.length - 1)),
            };
          },
        },
        props: {
          decorations(state) {
            const { matches, index } = getSearchState(state);
            return DecorationSet.create(
              state.doc,
              matches.map(({ from, to }, i) =>
                Decoration.inline(from, to, {
                  class: i === index ? "search-match current" : "search-match",
                })
              )
            );
          },
        },
      }),
    ];
  },
});
