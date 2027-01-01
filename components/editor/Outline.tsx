"use client";
import { X } from "lucide-react";
import { useMemo } from "react";

import { cn } from "@/lib/utils";
import { RULER_HEIGHT } from "@/constant";
import { Button } from "@/components/ui/button";
import { useViewStore } from "@/store/useViewStore";
import { useEditorStore } from "@/store/useEditorStore";

// Space to leave for the header when scrolling to a heading
const HEADER_SPACE = 150;

const OutlinePanel = () => {
  const { editor } = useEditorStore();
  const { zoom, showRuler, toggle } = useViewStore();
  const doc = editor?.state.doc;
  const cursor = editor?.state.selection.head ?? 0;

  const headings = useMemo(() => {
    const list: { text: string; level: number; pos: number }[] = [];
    doc?.descendants((node, pos) => {
      if (node.type.name === "heading" && node.textContent.trim()) {
        list.push({ text: node.textContent, level: node.attrs.level, pos });
      }
      return !node.isTextblock;
    });
    return list;
  }, [doc]);
  const topLevel = Math.min(...headings.map(({ level }) => level));
  const current = headings.findLast(({ pos }) => pos <= cursor);

  const goTo = (pos: number) => {
    if (!editor) return;
    editor.commands.focus(pos + 1, { scrollIntoView: false });
    const heading = editor.view.nodeDOM(pos);
    if (!(heading instanceof HTMLElement)) return;
    window.scrollBy({
      top: heading.getBoundingClientRect().top - HEADER_SPACE,
    });
  };

  return (
    <nav
      aria-label="Document outline"
      // Next to the ruler, which grows when zooming in
      style={{ left: showRuler ? RULER_HEIGHT * zoom : 0 }}
      className="fixed bottom-0 top-[121px] z-[6] flex w-60 flex-col bg-canvas px-3 pb-14 pt-4 max-lg:border-r max-lg:shadow-lg print:hidden"
    >
      <div className="flex items-center justify-between pl-2">
        <h2 className="text-sm font-medium">Outline</h2>
        <Button
          size="icon"
          variant="ghost"
          className="size-8"
          aria-label="Close outline"
          onClick={() => toggle("showOutline")}
        >
          <X />
        </Button>
      </div>
      {headings.length > 0 ? (
        <ul className="mt-1 min-h-0 flex-1 overflow-y-auto">
          {headings.map((heading) => {
            const isCurrent = heading === current;
            return (
              <li key={heading.pos}>
                <button
                  type="button"
                  title={heading.text}
                  aria-current={isCurrent || undefined}
                  onClick={() => goTo(heading.pos)}
                  style={{ paddingLeft: 8 + (heading.level - topLevel) * 12 }}
                  className={cn(
                    "min-h-8 w-full cursor-pointer truncate rounded-md pr-2 text-left text-sm text-slate-600 outline-none hover:bg-slate-200/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring",
                    isCurrent && "font-medium text-primary"
                  )}
                >
                  {heading.text}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="px-2 pt-2 text-sm text-muted-foreground">
          Headings you add will appear here.
        </p>
      )}
    </nav>
  );
};

const Outline = () => {
  const showOutline = useViewStore((state) => state.showOutline);

  return showOutline ? <OutlinePanel /> : null;
};

export default Outline;
