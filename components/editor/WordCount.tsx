"use client";
import { useMemo } from "react";
import { Node } from "@tiptap/pm/model";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useViewStore } from "@/store/useViewStore";
import { useEditorStore } from "@/store/useEditorStore";

const getText = (doc: Node, from: number, to: number) =>
  doc.textBetween(from, to, "\n", " ");
const countWords = (text: string) => text.match(/\S+/g)?.length ?? 0;
// Counts an emoji or accented letter as one, and leaves out line breaks
const countCharacters = (text: string) =>
  Array.from(text.replace(/\n/g, "")).length;

const useDocumentText = () => {
  const { editor } = useEditorStore();
  const doc = editor?.state.doc;
  const { from, to } = editor?.state.selection ?? { from: 0, to: 0 };

  const text = useMemo(
    () => (doc ? getText(doc, 0, doc.content.size) : ""),
    [doc]
  );
  const selected = useMemo(
    () => (doc && from !== to ? getText(doc, from, to) : ""),
    [doc, from, to]
  );

  return { text, selected };
};

const Stats = ({ text }: { text: string }) => {
  const stats: [string, number][] = [
    ["Words", countWords(text)],
    ["Characters", countCharacters(text)],
    ["Characters without spaces", countCharacters(text.replace(/\s/g, ""))],
  ];

  return stats.map(([label, count]) => (
    <div key={label} className="flex justify-between gap-8">
      <dt className="text-muted-foreground">{label}</dt>
      <dd className="tabular-nums">{count.toLocaleString()}</dd>
    </div>
  ));
};

export const WordStats = () => {
  const pageCount = useEditorStore((state) => state.pageCount);
  const { text, selected } = useDocumentText();

  return (
    <div className="text-sm">
      <dl className="space-y-1.5">
        <div className="flex justify-between gap-8">
          <dt className="text-muted-foreground">Pages</dt>
          <dd className="tabular-nums">{pageCount}</dd>
        </div>
        <Stats text={text} />
      </dl>
      {selected && (
        <div className="mt-3 border-t pt-3">
          <p className="mb-1.5 font-medium">Selected text</p>
          <dl className="space-y-1.5">
            <Stats text={selected} />
          </dl>
        </div>
      )}
    </div>
  );
};

const Counter = () => {
  const { text, selected } = useDocumentText();
  const words = useMemo(() => countWords(text), [text]);
  const total = `${words.toLocaleString()} ${words === 1 ? "word" : "words"}`;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="fixed bottom-4 left-14 z-10 cursor-pointer rounded-md border bg-white px-3 py-1.5 text-xs text-slate-700 shadow-sm outline-none hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-ring print:hidden">
        {selected
          ? `${countWords(selected).toLocaleString()} of ${total}`
          : total}
      </DropdownMenuTrigger>
      <DropdownMenuContent side="top" align="start" className="w-72 p-3.5">
        <WordStats />
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

const WordCount = () => {
  const hasEditor = useEditorStore((state) => !!state.editor);
  const showWordCount = useViewStore((state) => state.showWordCount);

  return hasEditor && showWordCount ? <Counter /> : null;
};

export default WordCount;
