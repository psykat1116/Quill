"use client";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAccess } from "@/hook/useAccess";
import { useEditorStore } from "@/store/useEditorStore";
import { getSearchState } from "@/components/extension/search";

const FindPanel = () => {
  const { canEdit } = useAccess();
  const { editor, setIsFindOpen } = useEditorStore();
  const [query, setQuery] = useState(() => {
    // Start from the selected text, unless it spans paragraphs
    if (!editor) return "";
    const { from, to, $from, $to } = editor.state.selection;
    return $from.sameParent($to) ? editor.state.doc.textBetween(from, to) : "";
  });
  const [replacement, setReplacement] = useState("");
  const [matchCase, setMatchCase] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const { matches, index } = editor
    ? getSearchState(editor.state)
    : { matches: [], index: 0 };
  const hasMatches = matches.length > 0;

  const showCurrent = useCallback(() => {
    requestAnimationFrame(() => {
      editor?.view.dom
        .querySelector(".search-match.current")
        ?.scrollIntoView({ block: "center" });
    });
  }, [editor]);

  useEffect(() => {
    editor?.commands.setSearch(query, matchCase);
    showCurrent();
  }, [editor, query, matchCase, showCurrent]);

  // Remove the highlights when the panel closes
  useEffect(() => {
    return () => {
      if (editor && !editor.isDestroyed) editor.commands.setSearch("", false);
    };
  }, [editor]);

  useEffect(() => {
    inputRef.current?.select();
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        inputRef.current?.select();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const move = (step: number) => {
    editor?.commands.moveSearch(step);
    showCurrent();
  };

  const close = () => {
    const match = matches[index];
    if (match) editor?.commands.setTextSelection(match);
    setIsFindOpen(false);
    editor?.commands.focus();
  };

  return (
    <div
      role="dialog"
      aria-label={canEdit ? "Find and replace" : "Find"}
      onKeyDown={(e) => {
        if (e.key === "Escape") close();
      }}
      className="fixed right-4 top-32 z-10 w-88 max-w-[calc(100vw-2rem)] space-y-2 rounded-lg border bg-white p-3 shadow-lg print:hidden"
    >
      <div className="flex items-center gap-1">
        <div className="relative flex-1">
          <Input
            ref={inputRef}
            autoFocus
            value={query}
            aria-label="Find"
            placeholder="Find"
            className="pr-20"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") move(e.shiftKey ? -1 : 1);
            }}
          />
          <span
            role="status"
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground"
          >
            {query &&
              (hasMatches ? `${index + 1} of ${matches.length}` : "No results")}
          </span>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="size-8"
          aria-label="Previous match"
          disabled={!hasMatches}
          onClick={() => move(-1)}
        >
          <ChevronUp />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="size-8"
          aria-label="Next match"
          disabled={!hasMatches}
          onClick={() => move(1)}
        >
          <ChevronDown />
        </Button>
        <Button
          size="icon"
          variant="ghost"
          className="size-8"
          aria-label="Close"
          onClick={close}
        >
          <X />
        </Button>
      </div>
      {canEdit && (
        <Input
          value={replacement}
          aria-label="Replace with"
          placeholder="Replace with"
          onChange={(e) => setReplacement(e.target.value)}
        />
      )}
      <div className="flex items-center justify-between gap-2">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={matchCase}
            onChange={(e) => setMatchCase(e.target.checked)}
            className="size-4 accent-primary"
          />
          Match case
        </label>
        {canEdit && (
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              disabled={!hasMatches}
              onClick={() => {
                editor?.commands.replaceMatch(replacement);
                showCurrent();
              }}
            >
              Replace
            </Button>
            <Button
              size="sm"
              variant="outline"
              disabled={!hasMatches}
              onClick={() => editor?.commands.replaceAllMatches(replacement)}
            >
              Replace all
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

const FindReplace = () => {
  const { isFindOpen, setIsFindOpen } = useEditorStore();

  // Replaces the browser's own find, which can't replace text
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        (e.ctrlKey || e.metaKey) &&
        !e.shiftKey &&
        !e.altKey &&
        e.key.toLowerCase() === "f"
      ) {
        e.preventDefault();
        setIsFindOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      setIsFindOpen(false);
    };
  }, [setIsFindOpen]);

  return isFindOpen ? <FindPanel /> : null;
};

export default FindReplace;
