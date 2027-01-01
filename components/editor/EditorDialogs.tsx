"use client";
import { useEffect } from "react";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Id } from "@/convex/_generated/dataModel";
import { WordStats } from "@/components/editor/WordCount";
import { useAccess } from "@/hook/useAccess";
import ShareDialog from "@/components/modal/ShareDialog";
import LinkDialog from "@/components/modal/LinkDialog";
import RenameDialog from "@/components/modal/RenameDialog";
import RemoveDialog from "@/components/modal/RemoveDialog";
import ImageUrlDialog from "@/components/modal/ImageUrlDialog";
import PageSetupDialog from "@/components/modal/PageSetupDialog";
import ShortcutsDialog from "@/components/modal/ShortcutsDialog";
import { EditorDialog, useEditorStore } from "@/store/useEditorStore";

interface EditorDialogsProps {
  id: Id<"documents">;
  title: string;
}

/** Dialogs for the open document, and the shortcuts that open them */
const EditorDialogs = ({ id, title }: EditorDialogsProps) => {
  const { canEdit } = useAccess();
  const dialog = useEditorStore((state) => state.dialog);
  const setDialog = useEditorStore((state) => state.setDialog);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (!(e.ctrlKey || e.metaKey) || e.shiftKey || e.altKey) return;
      const { editor, dialog } = useEditorStore.getState();
      if (dialog) return;

      if (e.key === "k" && canEdit) setDialog("link");
      else if (e.key === "/") setDialog("shortcuts");
      else if (e.key === "\\" && canEdit) editor?.chain().focus().unsetAllMarks().run();
      else return;
      e.preventDefault();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      setDialog(null);
    };
  }, [canEdit, setDialog]);

  const getProps = (name: EditorDialog) => ({
    open: dialog === name,
    onOpenChange: (open: boolean) => {
      setDialog(open ? name : null);
      // Go back to the text, so people can keep typing
      if (!open) {
        setTimeout(() => {
          const { editor } = useEditorStore.getState();
          editor?.commands.focus(null, { scrollIntoView: false });
        });
      }
    },
  });

  return (
    <>
      <LinkDialog {...getProps("link")} />
      <ImageUrlDialog {...getProps("image-url")} />
      <PageSetupDialog {...getProps("page-setup")} />
      <ShareDialog documentId={id} title={title} {...getProps("share")} />
      <ShortcutsDialog {...getProps("shortcuts")} />
      {/* The key starts the field from the current title */}
      <RenameDialog
        key={title}
        title={title}
        documentId={id}
        {...getProps("rename")}
      />
      <RemoveDialog documentId={id} leaveFirst {...getProps("remove")} />
      <Dialog {...getProps("word-count")}>
        <DialogContent aria-describedby={undefined} className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Word count</DialogTitle>
          </DialogHeader>
          <WordStats />
        </DialogContent>
      </Dialog>
    </>
  );
};

export default EditorDialogs;
