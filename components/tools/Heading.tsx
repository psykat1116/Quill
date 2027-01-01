import { type Level } from "@tiptap/extension-heading";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

export const headings: { label: string; level: Level; fontSize: string }[] = [
  { label: "Heading 1", level: 1, fontSize: "24px" },
  { label: "Heading 2", level: 2, fontSize: "21px" },
  { label: "Heading 3", level: 3, fontSize: "18px" },
  { label: "Heading 4", level: 4, fontSize: "16px" },
  { label: "Heading 5", level: 5, fontSize: "15px" },
  { label: "Heading 6", level: 6, fontSize: "14px" },
];

const Heading = () => {
  const { editor } = useEditorStore();
  const current = headings.find(({ level }) =>
    editor?.isActive("heading", { level })
  );

  return (
    <ToolbarMenu
      label="Text style"
      className="w-32 justify-between px-2"
      value={<span className="truncate">{current?.label ?? "Normal text"}</span>}
    >
      <ToolbarMenuItem
        isActive={!current}
        onSelect={() => editor?.chain().focus().setParagraph().run()}
      >
        Normal text
      </ToolbarMenuItem>
      {headings.map(({ label, level, fontSize }) => (
        <ToolbarMenuItem
          key={level}
          style={{ fontSize, fontWeight: 600 }}
          isActive={current?.level === level}
          onSelect={() => editor?.chain().focus().setHeading({ level }).run()}
        >
          {label}
        </ToolbarMenuItem>
      ))}
    </ToolbarMenu>
  );
};

export default Heading;
