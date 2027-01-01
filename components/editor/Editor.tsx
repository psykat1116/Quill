"use client";
import { useEffect } from "react";
import Link from "@tiptap/extension-link";
import { Table } from "@tiptap/extension-table";
import StarterKit from "@tiptap/starter-kit";
import { Color } from "@tiptap/extension-color";
import TaskItem from "@tiptap/extension-task-item";
import TableRow from "@tiptap/extension-table-row";
import TaskList from "@tiptap/extension-task-list";
import Highlight from "@tiptap/extension-highlight";
import Underline from "@tiptap/extension-underline";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import TextAlign from "@tiptap/extension-text-align";
import TableCell from "@tiptap/extension-table-cell";
import { TextStyle } from "@tiptap/extension-text-style";
import FontFamily from "@tiptap/extension-font-family";
import ImageResize from "tiptap-extension-resize-image";
import TableHeader from "@tiptap/extension-table-header";
import { useEditor, EditorContent } from "@tiptap/react";
import { useLiveblocksExtension } from "@liveblocks/react-tiptap";

import { cn } from "@/lib/utils";
import { PAGE_GAP, RULER_HEIGHT } from "@/constant";
import { useAccess } from "@/hook/useAccess";
import { usePageSetup } from "@/hook/usePageSetup";
import Ruler from "@/components/editor/Ruler";
import VerticalRuler from "@/components/editor/VerticalRuler";
import Threads from "@/components/editor/Threads";
import { useEditorStore } from "@/store/useEditorStore";
import { useViewStore } from "@/store/useViewStore";
import { FontSizeExtension } from "@/components/extension/font-size";
import { SearchExtension } from "@/components/extension/search";
import { PageBreakExtension } from "@/components/extension/page-break";
import { TextCaseExtension } from "@/components/extension/text-case";
import { PaginationExtension } from "@/components/extension/pagination";
import { LineHeightExtension } from "@/components/extension/line-height";

interface EditorProps {
  initialContent?: string;
}

const Editor = ({ initialContent }: EditorProps) => {
  const { canEdit } = useAccess();
  const { setEditor } = useEditorStore();
  const pageCount = useEditorStore((state) => state.pageCount);
  const setPageCount = useEditorStore((state) => state.setPageCount);
  const { width, height, leftMargin, rightMargin, topMargin, bottomMargin } =
    usePageSetup();
  const { zoom, showRuler, showOutline, showComments, spellCheck } =
    useViewStore();
  const Liveblocks = useLiveblocksExtension({
    // Only editors can save changes, so nobody else should make any
    initialContent: canEdit ? initialContent : undefined,
    offlineSupport_experimental: canEdit,
  });

  const editor = useEditor({
    editable: canEdit,
    autofocus: canEdit,
    onCreate({ editor }) {
      setEditor(editor);
    },
    onDestroy() {
      setEditor(null);
    },
    onUpdate({ editor }) {
      setEditor(editor);
    },
    onSelectionUpdate({ editor }) {
      setEditor(editor);
    },
    onTransaction({ editor }) {
      setEditor(editor);
    },
    onFocus({ editor }) {
      setEditor(editor);
    },
    onBlur({ editor }) {
      setEditor(editor);
    },
    onContentError({ editor }) {
      setEditor(editor);
    },
    extensions: [
      Color,
      Table,
      Liveblocks,
      TaskList,
      TableRow,
      TableCell,
      TextStyle,
      Underline,
      Subscript.extend({ excludes: "subscript superscript" }),
      Superscript.extend({ excludes: "subscript superscript" }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      StarterKit.configure({
        // Undo/redo is handled by Liveblocks
        undoRedo: false,
        // Bundled since Tiptap 3, registered separately below
        link: false,
        underline: false,
      }),
      FontFamily,
      TableHeader,
      // v1.5 renamed this node to "imageResize"; keep "image" so saved documents still work
      ImageResize.extend({ name: "image" }),
      FontSizeExtension,
      PageBreakExtension,
      SearchExtension,
      TextCaseExtension,
      PaginationExtension.configure({ onPageCountChange: setPageCount }),
      LineHeightExtension.configure({
        types: ["heading", "paragraph"],
        defaultLineHeight: "normal",
      }),
      TaskItem.configure({ nested: true }),
      Highlight.configure({
        multicolor: true,
      }),
      Link.configure({
        openOnClick: false,
        autolink: true,
        defaultProtocol: "https",
        protocols: ["http", "https", "mailto"],
        linkOnPaste: true,
      }),
    ],
    content: "<p>Hello World! 🌎️</p>",
    editorProps: {
      attributes: {
        class: "document-page",
      },
    },
    immediatelyRender: false,
  });

  useEffect(() => {
    editor?.view.dom.setAttribute("spellcheck", String(spellCheck));
  }, [editor, spellCheck]);

  const pagesHeight = pageCount * (height + PAGE_GAP) - PAGE_GAP;
  // With the ruler, and the space above and below the pages
  const columnHeight = pagesHeight + (showRuler ? RULER_HEIGHT : 0) + 32;
  const pageStyle = {
    "--zoom": zoom === 1 ? "none" : zoom,
    "--page-width": `${width}px`,
    "--page-height": `${height}px`,
    "--pages-height": `${pagesHeight}px`,
    "--margin-top": `${topMargin}px`,
    "--margin-right": `${rightMargin}px`,
    "--margin-bottom": `${bottomMargin}px`,
    "--margin-left": `${leftMargin}px`,
  } as React.CSSProperties;

  return (
    <div className="size-full overflow-x-auto bg-canvas print:bg-white print:overflow-visible">
      {/* Print with the same page size and margins as on screen. Browsers round
          the paper size, so one pixel is left over for the last line to fit. */}
      <style>
        {`@page { size: ${width}px ${height}px; margin: ${topMargin}px ${rightMargin}px ${Math.max(0, bottomMargin - 1)}px ${leftMargin}px; }`}
      </style>
      <div
        className="flex min-w-max print:block print:min-w-0"
      >
        {showRuler && <VerticalRuler pageCount={pageCount} />}
        {/* The right padding balances the ruler, so the page stays centered */}
        <div
          className={cn(
            "flex-1 pl-4 print:p-0",
            showRuler ? "pr-10" : "pr-4",
            showOutline && "lg:pl-64"
          )}
        >
          {/* Scaling keeps the layout, so pages break the same at every zoom */}
          <div
            style={{ width: width * zoom, height: columnHeight * zoom }}
            className="mx-auto print:h-auto! print:w-full!"
          >
            <div
              style={pageStyle}
              className="w-(--page-width) origin-top-left [scale:var(--zoom)] print:w-full print:[scale:none]"
            >
              {showRuler && <Ruler />}
              <div className="py-4 print:p-0">
                <div className="relative">
                  <EditorContent editor={editor} />
                  {Array.from({ length: pageCount - 1 }, (_, i) => (
                    <div
                      key={i}
                      aria-hidden="true"
                      style={{
                        height: PAGE_GAP,
                        top: (i + 1) * (height + PAGE_GAP) - PAGE_GAP,
                      }}
                      className="pointer-events-none absolute -inset-x-px z-[1] border-y border-slate-200 bg-canvas print:hidden"
                    />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Outside the scaled part, because Liveblocks places these itself */}
      {showComments && <Threads editor={editor} />}
    </div>
  );
};

export default Editor;
