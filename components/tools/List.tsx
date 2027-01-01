import { ListIcon, ListOrdered } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

const List = () => {
  const { editor } = useEditorStore();

  return (
    <ToolbarMenu
      label="List"
      icon={editor?.isActive("orderedList") ? ListOrdered : ListIcon}
    >
      <ToolbarMenuItem
        icon={ListIcon}
        isActive={editor?.isActive("bulletList")}
        onSelect={() => editor?.chain().focus().toggleBulletList().run()}
      >
        Bulleted list
      </ToolbarMenuItem>
      <ToolbarMenuItem
        icon={ListOrdered}
        isActive={editor?.isActive("orderedList")}
        onSelect={() => editor?.chain().focus().toggleOrderedList().run()}
      >
        Numbered list
      </ToolbarMenuItem>
    </ToolbarMenu>
  );
};

export default List;
