"use client";
import { api } from "@/convex/_generated/api";
import { Preloaded, usePreloadedQuery } from "convex/react";

import { AccessProvider } from "@/hook/useAccess";
import Room from "@/components/editor/Room";
import Editor from "@/components/editor/Editor";
import WordCount from "@/components/editor/WordCount";
import Outline from "@/components/editor/Outline";
import EditorDialogs from "@/components/editor/EditorDialogs";
import FindReplace from "@/components/editor/FindReplace";
import ReadingToolbar from "@/components/editor/ReadingToolbar";
import Navbar from "@/components/navbar/Navbar";
import Toolbar from "@/components/editor/Toolbar";

interface DocumentProps {
  preloadedDocument: Preloaded<typeof api.documents.getById>;
}

const Document = ({ preloadedDocument }: DocumentProps) => {
  const document = usePreloadedQuery(preloadedDocument);
  const { role, canManage } = document;

  return (
    <AccessProvider role={role} canManage={canManage}>
      {/* The key reconnects with the new permissions when the role changes */}
      <Room key={role}>
        <div className="min-h-dvh bg-canvas print:bg-white">
          <header className="sticky top-0 z-10 flex flex-col gap-2 border-b bg-white px-3 py-2 sm:px-4 print:hidden">
            <Navbar data={document} />
            {role === "editor" ? <Toolbar /> : <ReadingToolbar />}
          </header>
          <main>
            <Editor initialContent={document.initialContent} />
            <FindReplace />
            <Outline />
            <WordCount />
          </main>
          <EditorDialogs id={document._id} title={document.title} />
        </div>
      </Room>
    </AccessProvider>
  );
};

export default Document;
