import {
  BetweenHorizontalEnd,
  BetweenHorizontalStart,
  BetweenVerticalEnd,
  BetweenVerticalStart,
  PanelTop,
  Table,
  TableCellsMerge,
  TableCellsSplit,
  Trash2,
} from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import TableGrid from "@/components/navbar/menus/TableGrid";
import { MenuItem, SubMenu } from "@/components/navbar/menus/MenuParts";

const TableMenu = () => {
  const { editor } = useEditorStore();
  if (!editor) return null;

  const run = () => editor.chain().focus();
  const isOutside = !editor.isActive("table");

  return (
    <>
      <SubMenu icon={Table} label="Insert table">
        <TableGrid />
      </SubMenu>
      <MenubarSeparator />
      <MenuItem
        icon={BetweenHorizontalEnd}
        disabled={isOutside}
        onSelect={() => run().addRowBefore().run()}
      >
        Insert row above
      </MenuItem>
      <MenuItem
        icon={BetweenHorizontalStart}
        disabled={isOutside}
        onSelect={() => run().addRowAfter().run()}
      >
        Insert row below
      </MenuItem>
      <MenuItem
        icon={BetweenVerticalEnd}
        disabled={isOutside}
        onSelect={() => run().addColumnBefore().run()}
      >
        Insert column left
      </MenuItem>
      <MenuItem
        icon={BetweenVerticalStart}
        disabled={isOutside}
        onSelect={() => run().addColumnAfter().run()}
      >
        Insert column right
      </MenuItem>
      <MenubarSeparator />
      <MenuItem
        icon={TableCellsMerge}
        disabled={!editor.can().mergeCells()}
        onSelect={() => run().mergeCells().run()}
      >
        Merge selected cells
      </MenuItem>
      <MenuItem
        icon={TableCellsSplit}
        disabled={!editor.can().splitCell()}
        onSelect={() => run().splitCell().run()}
      >
        Split cell
      </MenuItem>
      <MenuItem
        icon={PanelTop}
        disabled={isOutside}
        onSelect={() => run().toggleHeaderRow().run()}
      >
        Turn header row on or off
      </MenuItem>
      <MenubarSeparator />
      <MenuItem
        icon={Trash2}
        disabled={isOutside}
        onSelect={() => run().deleteRow().run()}
      >
        Delete row
      </MenuItem>
      <MenuItem
        icon={Trash2}
        disabled={isOutside}
        onSelect={() => run().deleteColumn().run()}
      >
        Delete column
      </MenuItem>
      <MenuItem
        icon={Trash2}
        disabled={isOutside}
        onSelect={() => run().deleteTable().run()}
      >
        Delete table
      </MenuItem>
    </>
  );
};

export default TableMenu;
