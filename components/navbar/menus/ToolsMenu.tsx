import { Keyboard, Search, SpellCheck, WholeWord } from "lucide-react";

import { useAccess } from "@/hook/useAccess";
import { useViewStore } from "@/store/useViewStore";
import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import { MenuItem } from "@/components/navbar/menus/MenuParts";

const ToolsMenu = () => {
  const { canEdit } = useAccess();
  const { spellCheck, toggle } = useViewStore();
  const { setDialog, setIsFindOpen } = useEditorStore();

  return (
    <>
      {canEdit && (
        <MenuItem
          icon={SpellCheck}
          isActive={spellCheck}
          onSelect={() => toggle("spellCheck")}
        >
          Spell check
        </MenuItem>
      )}
      <MenuItem icon={WholeWord} onSelect={() => setDialog("word-count")}>
        Word count
      </MenuItem>
      <MenuItem icon={Search} keys="F" onSelect={() => setIsFindOpen(true)}>
        {canEdit ? "Find and replace" : "Find"}
      </MenuItem>
      <MenubarSeparator />
      <MenuItem icon={Keyboard} keys="/" onSelect={() => setDialog("shortcuts")}>
        Keyboard shortcuts
      </MenuItem>
    </>
  );
};

export default ToolsMenu;
