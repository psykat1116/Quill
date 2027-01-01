import { useEditorStore } from "@/store/useEditorStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

const fonts = [
  "Arial",
  "Courier New",
  "Georgia",
  "Times New Roman",
  "Verdana",
  "Tahoma",
  "Trebuchet MS",
  "Impact",
  "Comic Sans MS",
  "Lucida Console",
  "Palatino Linotype",
  "Arial Black",
  "Garamond",
  "Bookman",
  "Century Gothic",
  "Frank Ruhl Libre",
];

const FontFamily = () => {
  const { editor } = useEditorStore();
  const current = editor?.getAttributes("textStyle").fontFamily;

  return (
    <ToolbarMenu
      label="Font"
      className="w-36 justify-between px-2"
      contentClassName="max-h-80"
      value={<span className="truncate">{current || "Default font"}</span>}
    >
      <ToolbarMenuItem
        isActive={!current}
        onSelect={() => editor?.chain().focus().unsetFontFamily().run()}
      >
        Default font
      </ToolbarMenuItem>
      {fonts.map((font) => (
        <ToolbarMenuItem
          key={font}
          style={{ fontFamily: font }}
          isActive={current === font}
          onSelect={() => editor?.chain().focus().setFontFamily(font).run()}
        >
          {font}
        </ToolbarMenuItem>
      ))}
    </ToolbarMenu>
  );
};

export default FontFamily;
