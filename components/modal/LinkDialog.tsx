"use client";
import { useState } from "react";

import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useEditorStore } from "@/store/useEditorStore";

/** "example.com" would otherwise point to a page inside Quill */
const withProtocol = (address: string) =>
  /^([a-z][a-z\d+.-]*:|[/#])/i.test(address) ? address : `https://${address}`;

const LinkForm = ({ onClose }: { onClose: () => void }) => {
  const { editor } = useEditorStore();
  const [isLink] = useState(() => editor?.isActive("link") ?? false);
  const [href, setHref] = useState<string>(
    () => editor?.getAttributes("link").href ?? ""
  );
  const [text, setText] = useState("");
  // With nothing selected there is no text to turn into a link
  const needsText = !isLink && !!editor?.state.selection.empty;

  const onRemove = () => {
    editor?.chain().extendMarkRange("link").unsetLink().run();
    onClose();
  };

  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editor || !href.trim()) return;
    const address = withProtocol(href.trim());

    if (needsText) {
      editor
        .chain()
        .insertContent({
          type: "text",
          text: text.trim() || href.trim(),
          marks: [{ type: "link", attrs: { href: address } }],
        })
        // What is typed next isn't part of the link
        .command(({ tr, state }) => {
          tr.removeStoredMark(state.schema.marks.link);
          return true;
        })
        .run();
    } else {
      editor.chain().extendMarkRange("link").setLink({ href: address }).run();
    }
    onClose();
  };

  return (
    <form onSubmit={onSubmit}>
      <DialogHeader>
        <DialogTitle>{isLink ? "Edit link" : "Insert link"}</DialogTitle>
      </DialogHeader>
      <div className="my-5 space-y-4">
        {needsText && (
          <label className="block space-y-1.5 text-sm font-medium">
            <span>Text</span>
            <Input value={text} onChange={(e) => setText(e.target.value)} />
          </label>
        )}
        <label className="block space-y-1.5 text-sm font-medium">
          <span>Link address</span>
          <Input
            required
            autoFocus
            inputMode="url"
            placeholder="https://example.com"
            value={href}
            onChange={(e) => setHref(e.target.value)}
          />
        </label>
      </div>
      <DialogFooter>
        {isLink && (
          <Button
            type="button"
            variant="ghost"
            className="sm:mr-auto"
            onClick={onRemove}
          >
            Remove link
          </Button>
        )}
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Apply</Button>
      </DialogFooter>
    </form>
  );
};

interface LinkDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const LinkDialog = ({ open, onOpenChange }: LinkDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <LinkForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default LinkDialog;
