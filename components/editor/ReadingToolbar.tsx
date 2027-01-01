"use client";
import { Eye, MessageSquarePlus, MessageSquareText, Printer } from "lucide-react";

import Zoom from "@/components/tools/Zoom";
import { useAccess } from "@/hook/useAccess";
import { useEditorStore } from "@/store/useEditorStore";
import ToolbarButton from "@/components/tools/ToolbarButton";

/** The toolbar for people who can't edit */
const ReadingToolbar = () => {
  const { editor } = useEditorStore();
  const { canComment } = useAccess();
  const RoleIcon = canComment ? MessageSquareText : Eye;

  return (
    <div
      role="toolbar"
      aria-label="Document"
      className="flex min-h-10 items-center gap-0.5 rounded-lg bg-slate-100 px-2"
    >
      <ToolbarButton
        label="Print"
        icon={Printer}
        onClick={() => window.print()}
      />
      <Zoom />
      {canComment && (
        <ToolbarButton
          label="Comment on the selected text"
          icon={MessageSquarePlus}
          disabled={!editor || editor.state.selection.empty}
          onClick={() => editor?.chain().addPendingComment().run()}
          className="gap-2 px-2.5 disabled:pointer-events-none disabled:opacity-45"
        >
          <span>Comment</span>
        </ToolbarButton>
      )}
      <span className="ml-auto flex items-center gap-2 whitespace-nowrap px-2 text-sm text-slate-600">
        <RoleIcon aria-hidden="true" className="size-4" />
        <span className={canComment ? "max-sm:sr-only" : undefined}>
          {canComment ? "You can comment" : "View only"}
        </span>
      </span>
    </div>
  );
};

export default ReadingToolbar;
