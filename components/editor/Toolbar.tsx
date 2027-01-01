"use client";
import {
  Bold,
  Italic,
  ListTodo,
  LucideIcon,
  MessageSquarePlus,
  Printer,
  Redo2,
  RemoveFormatting,
  SpellCheck,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react";

import List from "@/components/tools/List";
import Align from "@/components/tools/Align";
import Photo from "@/components/tools/Photo";
import Anchor from "@/components/tools/Anchor";
import Heading from "@/components/tools/Heading";
import Zoom from "@/components/tools/Zoom";
import FontSize from "@/components/tools/FontSize";
import TextColor from "@/components/tools/TextColor";
import TableTools from "@/components/tools/TableTools";
import FontFamily from "@/components/tools/FontFamily";
import LineHeight from "@/components/tools/LineHeight";
import { useEditorStore } from "@/store/useEditorStore";
import { useViewStore } from "@/store/useViewStore";
import ToolbarButton from "@/components/tools/ToolbarButton";
import HighlightColor from "@/components/tools/HighlightColor";

const Divider = () => (
  <div aria-hidden="true" className="mx-1 h-5 w-px shrink-0 bg-slate-300" />
);

const Toolbar = () => {
  const { editor } = useEditorStore();
  const { spellCheck, toggle } = useViewStore();

  const sections: {
    label: string;
    icon: LucideIcon;
    onClick: () => void;
    isActive?: boolean;
  }[][] = [
    [
      {
        label: "Undo",
        icon: Undo2,
        onClick: () => {
          editor?.chain().focus().undo().run();
        },
      },
      {
        label: "Redo",
        icon: Redo2,
        onClick: () => {
          editor?.chain().focus().redo().run();
        },
      },
      {
        label: "Print",
        icon: Printer,
        onClick: () => {
          window.print();
        },
      },
      {
        label: "Spell check",
        icon: SpellCheck,
        onClick: () => toggle("spellCheck"),
        isActive: spellCheck,
      },
    ],
    [
      {
        label: "Bold",
        icon: Bold,
        onClick: () => {
          editor?.chain().focus().toggleBold().run();
        },
        isActive: editor?.isActive("bold"),
      },
      {
        label: "Italic",
        icon: Italic,
        onClick: () => {
          editor?.chain().focus().toggleItalic().run();
        },
        isActive: editor?.isActive("italic"),
      },
      {
        label: "Underline",
        icon: Underline,
        onClick: () => {
          editor?.chain().focus().toggleUnderline().run();
        },
        isActive: editor?.isActive("underline"),
      },
      {
        label: "Strikethrough",
        icon: Strikethrough,
        onClick: () => {
          editor?.chain().focus().toggleStrike().run();
        },
        isActive: editor?.isActive("strike"),
      },
    ],
    [
      {
        label: "Add comment",
        icon: MessageSquarePlus,
        onClick: () => {
          editor?.chain().focus().addPendingComment().run();
        },
        isActive: editor?.isActive("liveblocksCommentMark"),
      },
      {
        label: "Checklist",
        icon: ListTodo,
        onClick: () => {
          editor?.chain().focus().toggleTaskList().run();
        },
        isActive: editor?.isActive("taskList"),
      },
      {
        label: "Clear formatting",
        icon: RemoveFormatting,
        onClick: () => {
          editor?.chain().focus().unsetAllMarks().run();
        },
      },
    ],
  ];

  return (
    <div
      role="toolbar"
      aria-label="Formatting"
      className="flex min-h-10 items-center gap-0.5 overflow-x-auto rounded-lg bg-slate-100 px-2 [scrollbar-width:none]"
    >
      {sections[0].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
      <Zoom />
      <Divider />
      <Heading />
      <Divider />
      <FontFamily />
      <Divider />
      <FontSize />
      <Divider />
      {sections[1].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
      <TextColor />
      <HighlightColor />
      <Divider />
      <Anchor />
      <Photo />
      <Divider />
      <Align />
      <LineHeight />
      <List />
      <TableTools />
      <Divider />
      {sections[2].map((item) => (
        <ToolbarButton key={item.label} {...item} />
      ))}
    </div>
  );
};

export default Toolbar;
