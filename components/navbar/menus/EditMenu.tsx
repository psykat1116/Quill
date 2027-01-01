import {
  ClipboardPaste,
  ClipboardType,
  Copy,
  Redo2,
  Scissors,
  Search,
  TextSelect,
  Trash2,
  Undo2,
} from "lucide-react";
import { toast } from "sonner";

import { useAccess } from "@/hook/useAccess";
import { shortcut } from "@/lib/shortcut";
import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import { MenuItem } from "@/components/navbar/menus/MenuParts";

const EditMenu = () => {
  const { canEdit } = useAccess();
  const { editor, setIsFindOpen } = useEditorStore();
  const hasSelection = !!editor && !editor.state.selection.empty;

  // The browser copies whatever has focus, so the text needs it first
  const runNative = (command: "cut" | "copy") => {
    editor?.view.focus();
    document.execCommand(command);
  };

  const paste = async (plain: boolean) => {
    if (!editor) return;
    try {
      const [item] = plain ? [] : await navigator.clipboard.read();
      if (item?.types.includes("text/html")) {
        const html = await (await item.getType("text/html")).text();
        editor.view.pasteHTML(html);
      } else {
        editor.view.pasteText(await navigator.clipboard.readText());
      }
      editor.commands.focus();
    } catch {
      // The person or the browser didn't allow reading the clipboard
      toast.info(
        `Press ${shortcut(plain ? "Shift+V" : "V")} to paste in this browser.`
      );
    }
  };

  return (
    <>
      {canEdit && (
        <>
          <MenuItem
            icon={Undo2}
            keys="Z"
            onSelect={() => editor?.chain().focus().undo().run()}
          >
            Undo
          </MenuItem>
          <MenuItem
            icon={Redo2}
            keys="Shift+Z"
            onSelect={() => editor?.chain().focus().redo().run()}
          >
            Redo
          </MenuItem>
          <MenubarSeparator />
          <MenuItem
            icon={Scissors}
            keys="X"
            disabled={!hasSelection}
            onSelect={() => runNative("cut")}
          >
            Cut
          </MenuItem>
        </>
      )}
      <MenuItem
        icon={Copy}
        keys="C"
        disabled={!hasSelection}
        onSelect={() => runNative("copy")}
      >
        Copy
      </MenuItem>
      {canEdit && (
        <>
          <MenuItem icon={ClipboardPaste} keys="V" onSelect={() => paste(false)}>
            Paste
          </MenuItem>
          <MenuItem
            icon={ClipboardType}
            keys="Shift+V"
            onSelect={() => paste(true)}
          >
            Paste without formatting
          </MenuItem>
        </>
      )}
      <MenubarSeparator />
      <MenuItem
        icon={TextSelect}
        keys="A"
        onSelect={() => editor?.chain().focus().selectAll().run()}
      >
        Select all
      </MenuItem>
      {canEdit && (
        <MenuItem
          icon={Trash2}
          disabled={!hasSelection}
          onSelect={() => editor?.chain().focus().deleteSelection().run()}
        >
          Delete selection
        </MenuItem>
      )}
      <MenubarSeparator />
      <MenuItem icon={Search} keys="F" onSelect={() => setIsFindOpen(true)}>
        {canEdit ? "Find and replace" : "Find"}
      </MenuItem>
    </>
  );
};

export default EditMenu;
