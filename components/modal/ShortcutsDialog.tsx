"use client";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { shortcut } from "@/lib/shortcut";

const groups: { title: string; items: [label: string, keys: string][] }[] = [
  {
    title: "Text",
    items: [
      ["Bold", "B"],
      ["Italic", "I"],
      ["Underline", "U"],
      ["Strikethrough", "Shift+S"],
      ["Highlight", "Shift+H"],
      ["Superscript", "."],
      ["Subscript", ","],
      ["Code", "E"],
      ["Clear formatting", "\\"],
    ],
  },
  {
    title: "Paragraphs",
    items: [
      ["Normal text", "Alt+0"],
      ["Heading 1 to 6", "Alt+1…6"],
      ["Numbered list", "Shift+7"],
      ["Bulleted list", "Shift+8"],
      ["Checklist", "Shift+9"],
      ["Quote", "Shift+B"],
      ["Align left", "Shift+L"],
      ["Align center", "Shift+E"],
      ["Align right", "Shift+R"],
      ["Justify", "Shift+J"],
    ],
  },
  {
    title: "Document",
    items: [
      ["Undo", "Z"],
      ["Redo", "Shift+Z"],
      ["Find and replace", "F"],
      ["Insert link", "K"],
      ["Page break", "Enter"],
      ["Print", "P"],
      ["Keyboard shortcuts", "/"],
    ],
  },
];

interface ShortcutsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ShortcutsDialog = ({ open, onOpenChange }: ShortcutsDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-3xl"
      >
        <DialogHeader>
          <DialogTitle>Keyboard shortcuts</DialogTitle>
        </DialogHeader>
        <div className="grid gap-x-10 gap-y-6 pt-2 md:grid-cols-3">
          {groups.map(({ title, items }) => (
            <section key={title}>
              <h3 className="mb-2 text-sm font-medium">{title}</h3>
              <dl className="text-sm">
                {items.map(([label, keys]) => (
                  <div
                    key={label}
                    className="flex min-h-8 items-center justify-between gap-3"
                  >
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd>
                      <kbd className="whitespace-nowrap rounded border bg-slate-50 px-1.5 py-0.5 font-sans text-xs text-slate-700">
                        {shortcut(keys)}
                      </kbd>
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ShortcutsDialog;
