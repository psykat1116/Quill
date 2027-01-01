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

const ImageUrlForm = ({ onClose }: { onClose: () => void }) => {
  const { editor } = useEditorStore();
  const [src, setSrc] = useState("");

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        editor?.chain().setImage({ src: src.trim() }).run();
        onClose();
      }}
    >
      <DialogHeader>
        <DialogTitle>Insert image from a URL</DialogTitle>
      </DialogHeader>
      <label className="my-5 block space-y-1.5 text-sm font-medium">
        <span>Image address</span>
        <Input
          required
          autoFocus
          type="url"
          placeholder="https://example.com/image.png"
          value={src}
          onChange={(e) => setSrc(e.target.value)}
        />
      </label>
      <DialogFooter>
        <Button type="button" variant="outline" onClick={onClose}>
          Cancel
        </Button>
        <Button type="submit">Insert</Button>
      </DialogFooter>
    </form>
  );
};

interface ImageUrlDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ImageUrlDialog = ({ open, onOpenChange }: ImageUrlDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent aria-describedby={undefined}>
        <ImageUrlForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default ImageUrlDialog;
