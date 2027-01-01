import { useEditorStore } from "@/store/useEditorStore";
import ColorGrid from "@/components/tools/ColorGrid";
import ToolbarMenu from "@/components/tools/ToolbarMenu";

const TextColor = () => {
  const { editor } = useEditorStore();
  const value = editor?.getAttributes("textStyle").color;

  return (
    <ToolbarMenu
      label="Text color"
      value={
        <span className="flex flex-col items-center font-medium leading-none">
          A
          <span
            className="mt-0.5 h-1 w-4 rounded-full"
            style={{ backgroundColor: value || "#000000" }}
          />
        </span>
      }
    >
      <ColorGrid
        value={value}
        resetLabel="Default color"
        onReset={() => editor?.chain().focus().unsetColor().run()}
        onChange={(color) => editor?.chain().setColor(color).run()}
      />
    </ToolbarMenu>
  );
};

export default TextColor;
