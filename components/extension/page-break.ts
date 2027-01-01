import { mergeAttributes, Node } from "@tiptap/react";
import { TextSelection } from "@tiptap/pm/state";

declare module "@tiptap/core" {
  interface Commands<ReturnType> {
    pageBreak: {
      insertPageBreak: () => ReturnType;
    };
  }
}

/** A manual page break. pagination.ts moves what follows to the next page. */
export const PageBreakExtension = Node.create({
  name: "pageBreak",
  group: "block",
  atom: true,
  // Handle Mod-Enter before the line break extension does
  priority: 1000,
  parseHTML() {
    return [{ tag: 'div[data-type="page-break"]' }];
  },
  renderHTML({ HTMLAttributes }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, {
        "data-type": "page-break",
        // For documents saved as HTML and printed elsewhere
        style: "break-after: page",
      }),
    ];
  },
  addCommands() {
    return {
      insertPageBreak:
        () =>
        ({ tr, state, dispatch }) => {
          if (!dispatch) return true;

          const pageBreak = this.type.create();
          const paragraph = state.schema.nodes.paragraph;
          tr.deleteSelection();
          const { $from } = tr.selection;

          if ($from.depth === 1 && $from.parent.isTextblock) {
            if ($from.parentOffset === 0 && $from.parent.content.size > 0) {
              tr.insert($from.before(1), pageBreak);
            } else {
              const isAtEnd = $from.parentOffset === $from.parent.content.size;
              const { pos } = $from;
              tr.split(pos, 1, isAtEnd ? [{ type: paragraph }] : undefined);
              tr.insert(pos + 1, pageBreak);
              tr.setSelection(TextSelection.create(tr.doc, pos + 3));
            }
          } else {
            // Lists and tables stay whole, so break after them
            const after = $from.depth > 0 ? $from.after(1) : tr.selection.to;
            tr.insert(after, [pageBreak, paragraph.create()]);
            tr.setSelection(TextSelection.create(tr.doc, after + 2));
          }

          tr.scrollIntoView();
          return true;
        },
    };
  },
  addKeyboardShortcuts() {
    return {
      "Mod-Enter": () => this.editor.commands.insertPageBreak(),
    };
  },
});
