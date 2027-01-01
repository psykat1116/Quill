import { Highlighter } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ColorGrid from "@/components/tools/ColorGrid";
import ToolbarMenu from "@/components/tools/ToolbarMenu";

const HighlightColor = () => {
  const { editor } = useEditorStore();
  const value = editor?.getAttributes("highlight").color;

  return (
    <ToolbarMenu
      label="Highlight color"
      value={
        <span className="flex flex-col items-center">
          <Highlighter className="size-3.5" />
          <span
            className="mt-0.5 h-1 w-4 rounded-full bg-slate-300"
            style={{ backgroundColor: value }}
          />
        </span>
      }
    >
      <ColorGrid
        value={value}
        resetLabel="No highlight"
        onReset={() => editor?.chain().focus().unsetHighlight().run()}
        onChange={(color) => editor?.chain().setHighlight({ color }).run()}
      />
    </ToolbarMenu>
  );
};

export default HighlightColor;
