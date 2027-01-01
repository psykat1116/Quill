"use client";
import { toast } from "sonner";
import { useState } from "react";
import { useMutation } from "convex/react";

import {
  Dialog,
  DialogTrigger,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";

interface RenameDialogProps {
  title: string;
  /** The button that opens it. Leave out when using `open`. */
  children?: React.ReactNode;
  documentId: Id<"documents">;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const RenameDialog = ({
  documentId,
  children,
  title,
  open: controlledOpen,
  onOpenChange,
}: RenameDialogProps) => {
  const update = useMutation(api.documents.updateById);
  const [isUpdating, setIsUpdating] = useState(false);
  const [text, setText] = useState(title);
  const [ownOpen, setOwnOpen] = useState(false);
  const open = controlledOpen ?? ownOpen;
  const setOpen = onOpenChange ?? setOwnOpen;

  const handleUpdate = async (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsUpdating(true);
    await update({ id: documentId, title: text.trim() || "Untitled" })
      .then(() => {
        toast.success("Document renamed");
        setOpen(false);
      })
      .catch(() => {
        toast.error("Couldn't rename. Only the owner or an admin can do this.");
      })
      .finally(() => {
        setIsUpdating(false);
      });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children && <DialogTrigger asChild>{children}</DialogTrigger>}
      <DialogContent onClick={(e) => e.stopPropagation()}>
        <form onSubmit={handleUpdate}>
          <DialogHeader>
            <DialogTitle>Rename document</DialogTitle>
            <DialogDescription>
              Everyone with access will see the new name.
            </DialogDescription>
          </DialogHeader>
          <div className="my-4">
            <Input
              autoFocus
              value={text}
              aria-label="Document name"
              onChange={(e) => setText(e.target.value)} />
          </div>
          <DialogFooter>
            <DialogClose asChild disabled={isUpdating}>
              <Button type="button" variant="outline">Cancel</Button>
            </DialogClose>
            <Button type="submit" disabled={isUpdating}>
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default RenameDialog;
