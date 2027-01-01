import { Table2 } from "lucide-react";
import { type Editor } from "@tiptap/react";

import { useEditorStore } from "@/store/useEditorStore";
import { DropdownMenuSeparator } from "@/components/ui/dropdown-menu";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

// Separate from the button, so the checks only run while the menu is open
const TableItems = ({ editor }: { editor: Editor }) => {
  const run = () => editor.chain().focus();

  return (
    <>
      <ToolbarMenuItem onSelect={() => run().addRowBefore().run()}>
        Insert row above
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().addRowAfter().run()}>
        Insert row below
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().addColumnBefore().run()}>
        Insert column left
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().addColumnAfter().run()}>
        Insert column right
      </ToolbarMenuItem>
      <DropdownMenuSeparator />
      <ToolbarMenuItem
        disabled={!editor.can().mergeCells()}
        onSelect={() => run().mergeCells().run()}
      >
        Merge selected cells
      </ToolbarMenuItem>
      <ToolbarMenuItem
        disabled={!editor.can().splitCell()}
        onSelect={() => run().splitCell().run()}
      >
        Split cell
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().toggleHeaderRow().run()}>
        Turn header row on or off
      </ToolbarMenuItem>
      <DropdownMenuSeparator />
      <ToolbarMenuItem onSelect={() => run().deleteRow().run()}>
        Delete row
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().deleteColumn().run()}>
        Delete column
      </ToolbarMenuItem>
      <ToolbarMenuItem onSelect={() => run().deleteTable().run()}>
        Delete table
      </ToolbarMenuItem>
    </>
  );
};

/** Only shown while the cursor is in a table */
const TableTools = () => {
  const { editor } = useEditorStore();
  if (!editor?.isActive("table")) return null;

  return (
    <ToolbarMenu label="Table options" icon={Table2}>
      <TableItems editor={editor} />
    </ToolbarMenu>
  );
};

export default TableTools;
