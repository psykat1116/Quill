import { Extension } from "@tiptap/react";
import { Node } from "@tiptap/pm/model";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet, EditorView } from "@tiptap/pm/view";

import { PAGE_GAP } from "@/constant";

/**
 * Splits the document into pages.
 *
 * Page breaks are decorations: empty space that pushes text onto the next page.
 * They are never part of the document, so they aren't saved or sent to others.
 */
interface PageBreak {
  /** "node" pads a block, "text" splits a paragraph, "row" splits a table */
  kind: "node" | "text" | "row";
  pos: number;
  height: number;
}

interface Unit {
  kind: PageBreak["kind"];
  node: Node;
  pos: number;
  /** Where the unit ends */
  end: number;
  /** Where to add space to move this unit to the next page */
  breakPos: number;
}

// Stops a layout that never settles from looping
const MAX_PASSES = 5;

const paginationKey = new PluginKey<PageBreak[]>("pagination");

const isValid = (doc: Node, { kind, pos }: PageBreak) => {
  if (pos < 0 || pos >= doc.content.size) return false;
  const $pos = doc.resolve(pos);
  if (kind === "text") return $pos.parent.isTextblock && $pos.parentOffset > 0;
  if (kind === "row") return $pos.nodeAfter?.type.name === "tableRow";
  return !!$pos.nodeAfter?.isBlock;
};

const createDecoration = (doc: Node, { kind, pos, height }: PageBreak) => {
  if (kind === "node") {
    return Decoration.node(pos, pos + doc.nodeAt(pos)!.nodeSize, {
      class: "page-break-before",
      style: `--page-break: ${height}px`,
    });
  }

  // A wrong count would squeeze the real columns
  let columns = 0;
  if (kind === "row") {
    doc.resolve(pos).parent.firstChild?.forEach((cell) => {
      columns += cell.attrs.colspan;
    });
  }

  return Decoration.widget(
    pos,
    () => {
      if (kind === "text") {
        const span = document.createElement("span");
        span.className = "page-break-text";
        span.style.height = `${height}px`;
        return span;
      }
      const row = document.createElement("tr");
      row.className = "page-break-row";
      const cell = row.insertCell();
      cell.colSpan = columns;
      cell.style.height = `${height}px`;
      return row;
    },
    { side: -1, ignoreSelection: true, key: `${kind}-${height}-${columns}` }
  );
};

/** The smallest pieces that can be moved to another page */
const getUnits = (doc: Node) => {
  const units: Unit[] = [];

  doc.descendants((node, pos, parent, index) => {
    if (node.type.name === "table") {
      // Rows joined by a merged cell have to stay on one page
      let joinedUntil = 0;
      // A header row stays with the row below it
      const isHeader = node.firstChild?.children.every(
        ({ type }) => type.name === "tableHeader"
      );
      if (isHeader && node.childCount > 1) joinedUntil = 2;
      node.forEach((row, offset, rowIndex) => {
        const rowPos = pos + 1 + offset;
        const end = rowPos + row.nodeSize;
        if (rowIndex > 0 && rowIndex < joinedUntil) {
          units[units.length - 1].end = end;
        } else {
          units.push({ kind: "row", node: row, pos: rowPos, end, breakPos: rowPos });
        }
        row.forEach((cell) => {
          joinedUntil = Math.max(joinedUntil, rowIndex + cell.attrs.rowspan);
        });
      });
      return false;
    }
    if (node.isTextblock) {
      // Move the checkbox together with its text
      const isTask = parent?.type.name === "taskItem" && index === 0;
      units.push({
        kind: "text",
        node,
        pos,
        end: pos + node.nodeSize,
        breakPos: isTask ? pos - 1 : pos,
      });
      return false;
    }
    if (node.isAtom) {
      units.push({
        kind: "node",
        node,
        pos,
        end: pos + node.nodeSize,
        breakPos: pos,
      });
      return false;
    }
    return true;
  });

  return units;
};

const measure = (view: EditorView, current: PageBreak[]) => {
  const { doc } = view.state;
  const style = getComputedStyle(view.dom);
  // Zooming scales what the browser measures, but not the sizes in the styles
  const box = view.dom.getBoundingClientRect();
  const scale = box.width / view.dom.offsetWidth || 1;
  const origin = box.top / scale + view.dom.clientTop;
  // Set in Editor.tsx, from the page setup
  const pageHeight = parseFloat(style.getPropertyValue("--page-height"));
  const pageStep = pageHeight + PAGE_GAP;
  const marginTop = parseFloat(style.paddingTop);
  const marginBottom = parseFloat(style.paddingBottom);
  const pageTop = (page: number) => page * pageStep + marginTop;
  const pageBottom = (page: number) =>
    page * pageStep + pageHeight - marginBottom;

  // Space already added above a position, removed to get the unbroken layout
  const spaceBefore = (pos: number, includeOwn: boolean) =>
    current.reduce(
      (sum, b) =>
        b.pos < pos || (includeOwn && b.pos === pos) ? sum + b.height : sum,
      0
    );

  const breaks: PageBreak[] = [];
  let shift = 0;
  let page = 0;
  let isForced = false;
  // Headings just above the current unit, which should move together with it
  let heading: { breakPos: number; top: number } | null = null;

  const addBreak = (kind: PageBreak["kind"], pos: number, top: number) => {
    const height = Math.round((pageTop(page + 1) - top) * 100) / 100;
    breaks.push({ kind, pos, height });
    shift += height;
    page++;
  };

  for (const { kind, node, pos, end, breakPos } of getUnits(doc)) {
    const dom = view.nodeDOM(pos);
    if (!(dom instanceof HTMLElement)) continue;

    const rect = dom.getBoundingClientRect();
    // The last row of a joined group, otherwise the same element
    const last = kind === "row" ? doc.resolve(end).nodeBefore! : node;
    const lastDom = view.nodeDOM(end - last.nodeSize);
    const lastRect =
      lastDom instanceof HTMLElement ? lastDom.getBoundingClientRect() : rect;
    const top = rect.top / scale - origin - spaceBefore(pos, kind === "row");
    const bottom = lastRect.bottom / scale - origin - spaceBefore(end, false);

    while (top + shift >= pageTop(page + 1)) page++;

    if (isForced) {
      addBreak(kind === "row" ? "row" : "node", breakPos, top + shift);
      heading = null;
    }
    // A manual page break moves whatever comes next, and takes no space itself
    isForced = node.type.name === "pageBreak";
    if (isForced) continue;

    if (bottom + shift <= pageBottom(page) + 0.5) {
      if (node.type.name !== "heading") heading = null;
      else heading ??= { breakPos, top };
      continue;
    }

    if (kind === "text" && node.content.size > 0) {
      const lineHeight = parseFloat(getComputedStyle(dom).lineHeight);
      const getLine = (at: number) => {
        const coords = view.coordsAtPos(at, 1);
        const offset = origin + spaceBefore(at, true);
        const height = (coords.bottom - coords.top) / scale;
        const leading = Math.max(0, ((lineHeight || height) - height) / 2);
        return {
          top: coords.top / scale - offset - leading,
          bottom: coords.bottom / scale - offset + leading,
        };
      };

      let from = pos + 1;
      while (bottom + shift > pageBottom(page) + 0.5) {
        // Find the first position on a line that doesn't fit
        let low = from;
        let high = end - 1;
        while (low < high) {
          const middle = (low + high) >> 1;
          if (getLine(middle).bottom + shift > pageBottom(page) + 0.5) {
            high = middle;
          } else {
            low = middle + 1;
          }
        }

        const line = getLine(low);
        if (line.bottom + shift <= pageBottom(page) + 0.5) break;
        if (low === pos + 1) {
          if (top + shift <= pageTop(page) + 1) break;
          if (heading && heading.top + shift > pageTop(page) + 1) {
            addBreak("node", heading.breakPos, heading.top + shift);
          } else {
            addBreak("node", breakPos, top + shift);
          }
        } else {
          if (low === from) break;
          addBreak("text", low, line.top + shift);
        }
        from = low;
      }
    } else if (heading && heading.top + shift > pageTop(page) + 1) {
      addBreak("node", heading.breakPos, heading.top + shift);
    } else if (top + shift > pageTop(page) + 1) {
      addBreak(kind === "row" ? "row" : "node", breakPos, top + shift);
    }

    heading = node.type.name === "heading" ? { breakPos, top } : null;

    // Something taller than a page, such as a big image, runs over the gap
    while (bottom + shift > (page + 1) * pageStep) page++;
  }

  return { breaks, pageCount: page + 1 };
};

const isSame = (a: PageBreak[], b: PageBreak[]) =>
  a.length === b.length &&
  a.every(
    (item, i) =>
      item.kind === b[i].kind &&
      item.pos === b[i].pos &&
      Math.abs(item.height - b[i].height) < 1
  );

const isCaretVisible = (view: EditorView) => {
  const { top, bottom } = view.coordsAtPos(view.state.selection.head);
  return top >= 0 && bottom <= window.innerHeight;
};

interface PaginationOptions {
  onPageCountChange: (pageCount: number) => void;
}

export const PaginationExtension = Extension.create<PaginationOptions>({
  name: "pagination",
  addOptions() {
    return { onPageCountChange: () => {} };
  },
  addProseMirrorPlugins() {
    const { onPageCountChange } = this.options;

    return [
      new Plugin<PageBreak[]>({
        key: paginationKey,
        state: {
          init: () => [],
          apply(tr, breaks) {
            const next = tr.getMeta(paginationKey) as PageBreak[] | undefined;
            if (next) return next;
            if (!tr.docChanged) return breaks;
            return breaks.flatMap((item) => {
              const { pos, deleted } = tr.mapping.mapResult(item.pos);
              const mapped = { ...item, pos };
              return !deleted && isValid(tr.doc, mapped) ? [mapped] : [];
            });
          },
        },
        props: {
          decorations(state) {
            const breaks = paginationKey.getState(state) ?? [];
            return DecorationSet.create(
              state.doc,
              breaks.map((item) => createDecoration(state.doc, item))
            );
          },
        },
        view(view) {
          let frame = 0;
          let passes = 0;
          let lastLayout = "";
          let lastPageCount = 0;

          const update = () => {
            frame = 0;
            // Changing the page while someone composes text would interrupt it
            if (view.isDestroyed || view.composing) return;
            // Print styles handle paper pages, using the breaks already found
            if (window.matchMedia("print").matches) return;
            const style = getComputedStyle(view.dom);
            const layout = [
              style.padding,
              style.width,
              style.getPropertyValue("--page-height"),
            ].join(" ");
            if (layout !== lastLayout) {
              lastLayout = layout;
              passes = 0;
            }

            const current = paginationKey.getState(view.state) ?? [];
            const { breaks, pageCount } = measure(view, current);
            if (pageCount !== lastPageCount) {
              lastPageCount = pageCount;
              onPageCountChange(pageCount);
            }
            if (isSame(current, breaks)) {
              passes = 0;
              return;
            }
            if (passes >= MAX_PASSES) return;

            passes++;
            const wasVisible = view.hasFocus() && isCaretVisible(view);
            view.dispatch(
              view.state.tr
                .setMeta(paginationKey, breaks)
                .setMeta("addToHistory", false)
            );
            if (wasVisible && !isCaretVisible(view)) {
              view.dispatch(view.state.tr.scrollIntoView());
            }
            schedule();
          };

          const schedule = () => {
            if (!frame) frame = requestAnimationFrame(update);
          };
          const restart = () => {
            passes = 0;
            schedule();
          };

          // Margins, fonts and images change the layout without an edit
          const observer = new ResizeObserver(schedule);
          observer.observe(view.dom);
          view.dom.addEventListener("load", restart, true);
          view.dom.addEventListener("compositionend", restart);
          document.fonts.ready.then(restart);
          restart();

          return {
            update(_, previous) {
              if (!previous.doc.eq(view.state.doc)) restart();
            },
            destroy() {
              cancelAnimationFrame(frame);
              observer.disconnect();
              view.dom.removeEventListener("load", restart, true);
              view.dom.removeEventListener("compositionend", restart);
            },
          };
        },
      }),
    ];
  },
});
