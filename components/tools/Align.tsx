import { AlignCenter, AlignJustify, AlignLeft, AlignRight } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

export const alignments = [
  { label: "Left", value: "left", icon: AlignLeft, keys: "Shift+L" },
  { label: "Center", value: "center", icon: AlignCenter, keys: "Shift+E" },
  { label: "Right", value: "right", icon: AlignRight, keys: "Shift+R" },
  {
    label: "Justify",
    value: "justify",
    icon: AlignJustify,
    keys: "Shift+J",
  },
];

const Align = () => {
  const { editor } = useEditorStore();
  const current = alignments.find(({ value }) =>
    editor?.isActive({ textAlign: value })
  );

  return (
    <ToolbarMenu label="Align text" icon={current?.icon ?? AlignLeft}>
      {alignments.map(({ label, value, icon }) => (
        <ToolbarMenuItem
          key={value}
          icon={icon}
          isActive={current?.value === value}
          onSelect={() => editor?.chain().focus().setTextAlign(value).run()}
        >
          {label}
        </ToolbarMenuItem>
      ))}
    </ToolbarMenu>
  );
};

export default Align;
