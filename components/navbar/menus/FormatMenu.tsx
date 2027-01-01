import {
  AlignLeft,
  Bold,
  CaseLower,
  CaseSensitive,
  CaseUpper,
  Code,
  Heading,
  IndentDecrease,
  IndentIncrease,
  Italic,
  List,
  ListOrdered,
  ListTodo,
  Pilcrow,
  Quote,
  RemoveFormatting,
  SquareCode,
  Strikethrough,
  Subscript,
  Superscript,
  Type,
  Underline,
  UnfoldVertical,
} from "lucide-react";

import { alignments } from "@/components/tools/Align";
import { headings } from "@/components/tools/Heading";
import { lineHeights } from "@/components/tools/LineHeight";
import { useEditorStore } from "@/store/useEditorStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import { MenuItem, SubMenu } from "@/components/navbar/menus/MenuParts";

const FormatMenu = () => {
  const { editor } = useEditorStore();
  if (!editor) return null;

  const run = () => editor.chain().focus();
  const isOn = editor.isActive.bind(editor);
  const hasSelection = !editor.state.selection.empty;
  const listItem = isOn("taskItem") ? "taskItem" : "listItem";
  const lineHeight = editor.getAttributes(
    isOn("heading") ? "heading" : "paragraph"
  ).lineHeight;

  return (
    <>
      <SubMenu icon={Type} label="Text">
        <MenuItem
          icon={Bold}
          keys="B"
          isActive={isOn("bold")}
          onSelect={() => run().toggleBold().run()}
        >
          Bold
        </MenuItem>
        <MenuItem
          icon={Italic}
          keys="I"
          isActive={isOn("italic")}
          onSelect={() => run().toggleItalic().run()}
        >
          Italic
        </MenuItem>
        <MenuItem
          icon={Underline}
          keys="U"
          isActive={isOn("underline")}
          onSelect={() => run().toggleUnderline().run()}
        >
          Underline
        </MenuItem>
        <MenuItem
          icon={Strikethrough}
          keys="Shift+S"
          isActive={isOn("strike")}
          onSelect={() => run().toggleStrike().run()}
        >
          Strikethrough
        </MenuItem>
        <MenuItem
          icon={Superscript}
          keys="."
          isActive={isOn("superscript")}
          onSelect={() => run().toggleSuperscript().run()}
        >
          Superscript
        </MenuItem>
        <MenuItem
          icon={Subscript}
          keys=","
          isActive={isOn("subscript")}
          onSelect={() => run().toggleSubscript().run()}
        >
          Subscript
        </MenuItem>
        <MenuItem
          icon={Code}
          keys="E"
          isActive={isOn("code")}
          onSelect={() => run().toggleCode().run()}
        >
          Code
        </MenuItem>
        <MenubarSeparator />
        <MenuItem
          icon={CaseLower}
          disabled={!hasSelection}
          onSelect={() => run().setTextCase("lower").run()}
        >
          lowercase
        </MenuItem>
        <MenuItem
          icon={CaseUpper}
          disabled={!hasSelection}
          onSelect={() => run().setTextCase("upper").run()}
        >
          UPPERCASE
        </MenuItem>
        <MenuItem
          icon={CaseSensitive}
          disabled={!hasSelection}
          onSelect={() => run().setTextCase("title").run()}
        >
          Title Case
        </MenuItem>
      </SubMenu>
      <SubMenu icon={Heading} label="Paragraph styles">
        <MenuItem
          icon={Pilcrow}
          keys="Alt+0"
          isActive={isOn("paragraph") && !isOn("blockquote")}
          onSelect={() => run().setParagraph().run()}
        >
          Normal text
        </MenuItem>
        {headings.map(({ label, level, fontSize }) => (
          <MenuItem
            key={level}
            icon={Heading}
            keys={`Alt+${level}`}
            labelStyle={{ fontSize, fontWeight: 600 }}
            isActive={isOn("heading", { level })}
            onSelect={() => run().setHeading({ level }).run()}
          >
            {label}
          </MenuItem>
        ))}
        <MenubarSeparator />
        <MenuItem
          icon={Quote}
          keys="Shift+B"
          isActive={isOn("blockquote")}
          onSelect={() => run().toggleBlockquote().run()}
        >
          Quote
        </MenuItem>
        <MenuItem
          icon={SquareCode}
          keys="Alt+C"
          isActive={isOn("codeBlock")}
          onSelect={() => run().toggleCodeBlock().run()}
        >
          Code block
        </MenuItem>
      </SubMenu>
      <SubMenu icon={AlignLeft} label="Align">
        {alignments.map(({ label, value, icon, keys }) => (
          <MenuItem
            key={value}
            icon={icon}
            keys={keys}
            isActive={isOn({ textAlign: value })}
            onSelect={() => run().setTextAlign(value).run()}
          >
            {label}
          </MenuItem>
        ))}
      </SubMenu>
      <SubMenu icon={UnfoldVertical} label="Line spacing" className="min-w-44">
        {lineHeights.map(({ label, value }) => (
          <MenuItem
            key={value}
            icon={UnfoldVertical}
            isActive={lineHeight === value}
            onSelect={() => run().setLineHeight(value).run()}
          >
            {label}
          </MenuItem>
        ))}
      </SubMenu>
      <SubMenu icon={List} label="Lists">
        <MenuItem
          icon={List}
          keys="Shift+8"
          isActive={isOn("bulletList")}
          onSelect={() => run().toggleBulletList().run()}
        >
          Bulleted list
        </MenuItem>
        <MenuItem
          icon={ListOrdered}
          keys="Shift+7"
          isActive={isOn("orderedList")}
          onSelect={() => run().toggleOrderedList().run()}
        >
          Numbered list
        </MenuItem>
        <MenuItem
          icon={ListTodo}
          keys="Shift+9"
          isActive={isOn("taskList")}
          onSelect={() => run().toggleTaskList().run()}
        >
          Checklist
        </MenuItem>
        <MenubarSeparator />
        <MenuItem
          icon={IndentIncrease}
          disabled={!editor.can().sinkListItem(listItem)}
          onSelect={() => run().sinkListItem(listItem).run()}
        >
          Increase indent
        </MenuItem>
        <MenuItem
          icon={IndentDecrease}
          disabled={!editor.can().liftListItem(listItem)}
          onSelect={() => run().liftListItem(listItem).run()}
        >
          Decrease indent
        </MenuItem>
      </SubMenu>
      <MenubarSeparator />
      <MenuItem
        icon={RemoveFormatting}
        keys="\"
        onSelect={() => run().unsetAllMarks().run()}
      >
        Clear formatting
      </MenuItem>
    </>
  );
};

export default FormatMenu;
