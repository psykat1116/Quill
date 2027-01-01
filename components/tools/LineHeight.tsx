import { ListCollapse } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

export const lineHeights = [
  { label: "Default", value: "normal" },
  { label: "Single", value: "1" },
  { label: "1.25", value: "1.25" },
  { label: "1.5", value: "1.5" },
  { label: "1.75", value: "1.75" },
  { label: "Double", value: "2" },
];

const LineHeight = () => {
  const { editor } = useEditorStore();
  const current = editor?.getAttributes(
    editor.isActive("heading") ? "heading" : "paragraph"
  ).lineHeight;

  return (
    <ToolbarMenu label="Line spacing" icon={ListCollapse}>
      {lineHeights.map(({ label, value }) => (
        <ToolbarMenuItem
          key={value}
          isActive={current === value}
          onSelect={() => editor?.chain().focus().setLineHeight(value).run()}
        >
          {label}
        </ToolbarMenuItem>
      ))}
    </ToolbarMenu>
  );
};

export default LineHeight;
