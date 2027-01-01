"use client";
import { useAccess } from "@/hook/useAccess";
import { Menubar } from "@/components/ui/menubar";
import { Doc } from "@/convex/_generated/dataModel";
import { Menu } from "@/components/navbar/menus/MenuParts";
import FileMenu from "@/components/navbar/menus/FileMenu";
import EditMenu from "@/components/navbar/menus/EditMenu";
import ViewMenu from "@/components/navbar/menus/ViewMenu";
import InsertMenu from "@/components/navbar/menus/InsertMenu";
import FormatMenu from "@/components/navbar/menus/FormatMenu";
import TableMenu from "@/components/navbar/menus/TableMenu";
import ToolsMenu from "@/components/navbar/menus/ToolsMenu";

/** Each menu only renders while it is open, so typing stays fast */
const DocumentMenubar = ({ document }: { document: Doc<"documents"> }) => {
  const { canEdit } = useAccess();

  return (
    <Menubar className="h-auto gap-0 overflow-x-auto rounded-none border-none bg-transparent p-0 shadow-none [scrollbar-width:none]">
      <Menu label="File">
        <FileMenu document={document} />
      </Menu>
      <Menu label="Edit">
        <EditMenu />
      </Menu>
      <Menu label="View">
        <ViewMenu />
      </Menu>
      {canEdit && (
        <>
          <Menu label="Insert">
            <InsertMenu />
          </Menu>
          <Menu label="Format">
            <FormatMenu />
          </Menu>
          <Menu label="Table">
            <TableMenu />
          </Menu>
        </>
      )}
      <Menu label="Tools">
        <ToolsMenu />
      </Menu>
    </Menubar>
  );
};

export default DocumentMenubar;
