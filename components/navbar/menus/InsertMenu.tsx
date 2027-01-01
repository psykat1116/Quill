import {
  CalendarDays,
  ImageIcon,
  Link2,
  MessageSquarePlus,
  Minus,
  Omega,
  SeparatorHorizontal,
  Table,
  Upload,
} from "lucide-react";

import { useInsertImage } from "@/hook/useInsertImage";
import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import TableGrid from "@/components/navbar/menus/TableGrid";
import { MenuGrid, MenuItem, SubMenu } from "@/components/navbar/menus/MenuParts";

const symbols = Array.from(
  "–—…•·“”‘’«»©®™°§¶†€£¥₹¢×÷±≈≠≤≥∞√∑πµΩαβΔ←↑→↓↔✓✗★☆"
);

const InsertMenu = () => {
  const { editor, setDialog } = useEditorStore();
  const insertImage = useInsertImage();

  const insertText = (text: string) =>
    editor?.chain().focus().insertContent({ type: "text", text }).run();

  const today = new Date();
  const dates = [
    today.toLocaleDateString(undefined, { dateStyle: "long" }),
    today.toLocaleDateString(undefined, { dateStyle: "full" }),
    today.toLocaleDateString(undefined, { dateStyle: "short" }),
  ];

  return (
    <>
      <SubMenu icon={ImageIcon} label="Image">
        <MenuItem icon={Upload} onSelect={insertImage}>
          Upload from computer
        </MenuItem>
        <MenuItem icon={Link2} onSelect={() => setDialog("image-url")}>
          From a URL
        </MenuItem>
      </SubMenu>
      <SubMenu icon={Table} label="Table">
        <TableGrid />
      </SubMenu>
      <MenuItem icon={Link2} keys="K" onSelect={() => setDialog("link")}>
        Link
      </MenuItem>
      <MenuItem
        icon={MessageSquarePlus}
        disabled={!editor || editor.state.selection.empty}
        onSelect={() => editor?.chain().focus().addPendingComment().run()}
      >
        Comment
      </MenuItem>
      <MenubarSeparator />
      <SubMenu icon={CalendarDays} label="Date">
        {dates.map((date) => (
          <MenuItem
            key={date}
            icon={CalendarDays}
            onSelect={() => insertText(date)}
          >
            {date}
          </MenuItem>
        ))}
      </SubMenu>
      <SubMenu icon={Omega} label="Special characters" className="w-72">
        <MenuGrid
          columns={8}
          count={symbols.length}
          getLabel={(i) => symbols[i]}
          onSelect={(i) => insertText(symbols[i])}
        >
          {(i) => <span className="text-base">{symbols[i]}</span>}
        </MenuGrid>
      </SubMenu>
      <MenubarSeparator />
      <MenuItem
        icon={Minus}
        onSelect={() => editor?.chain().focus().setHorizontalRule().run()}
      >
        Horizontal line
      </MenuItem>
      <MenuItem
        icon={SeparatorHorizontal}
        keys="Enter"
        onSelect={() => editor?.chain().focus().insertPageBreak().run()}
      >
        Page break
      </MenuItem>
    </>
  );
};

export default InsertMenu;
