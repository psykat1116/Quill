import { Extension } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";

export type TextCase = "lower" | "upper" | "title";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    textCase: {
      /** Changes the letters of the selected text, keeping its formatting */
      setTextCase: (textCase: TextCase) => ReturnType;
    };
  }
}

const convert = (text: string, textCase: TextCase, before: string) => {
  if (textCase === "upper") return text.toLocaleUpperCase();
  const lower = text.toLocaleLowerCase();
  if (textCase === "lower") return lower;
  // Includes the character before, as formatting can change inside a word
  return (before + lower)
    .replace(/(^|[^\p{L}\p{N}'’])(\p{L})/gu, (_, start, letter) =>
      start + letter.toLocaleUpperCase()
    )
    .slice(before.length);
};

export const TextCaseExtension = Extension.create({
  name: "textCase",
  addCommands() {
    return {
      setTextCase:
        (textCase) =>
        ({ tr, state, dispatch }) => {
          const { from, to, empty } = tr.selection;
          if (empty) return false;
          if (!dispatch) return true;

          const { doc } = tr;
          doc.nodesBetween(from, to, (node, pos, parent) => {
            if (!node.isText || !parent) return;
            const start = Math.max(from, pos);
            const end = Math.min(to, pos + node.nodeSize);
            const $start = doc.resolve(start);
            const before = parent.textBetween(
              Math.max(0, $start.parentOffset - 1),
              $start.parentOffset,
              undefined,
              " "
            );
            const text = doc.textBetween(start, end);
            const next = convert(text, textCase, before);
            if (next === text) return;
            tr.replaceWith(
              tr.mapping.map(start),
              tr.mapping.map(end, -1),
              state.schema.text(next, node.marks)
            );
          });

          if (tr.docChanged && state.selection instanceof TextSelection) {
            tr.setSelection(
              TextSelection.create(
                tr.doc,
                tr.mapping.map(from, -1),
                tr.mapping.map(to)
              )
            );
          }
          return true;
        },
    };
  },
});
