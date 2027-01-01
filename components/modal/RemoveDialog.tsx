"use client";
import { toast } from "sonner";
import { useState } from "react";
import { useMutation } from "convex/react";
import { useRouter } from "next/navigation";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface RemoveDialogProps {
  documentId: Id<"documents">;
  /** The button that opens it. Leave out when using `open`. */
  children?: React.ReactNode;
  /** Leave the page first, when the open document is the one being deleted */
  leaveFirst?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

const RemoveDialog = ({
  documentId,
  children,
  leaveFirst = false,
  open,
  onOpenChange,
}: RemoveDialogProps) => {
  const router = useRouter();
  const remove = useMutation(api.documents.removeById);
  const [isRemoving, setIsRemoving] = useState(false);

  const handleDelete = async (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsRemoving(true);
    if (leaveFirst) router.push("/");
    await remove({ id: documentId })
      .then(() => {
        toast.success("Document deleted");
      })
      .catch(() => {
        toast.error("Couldn't delete. Only the owner or an admin can do this.");
      })
      .finally(() => {
        setIsRemoving(false);
      });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      {children && (
        <AlertDialogTrigger asChild>{children}</AlertDialogTrigger>
      )}
      <AlertDialogContent onClick={(e) => e.stopPropagation()}>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this document?</AlertDialogTitle>
          <AlertDialogDescription>
            It will be removed for everyone who has access. This can&apos;t be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel
            disabled={isRemoving}
            onClick={(e) => e.stopPropagation()}
          >
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isRemoving}
            className={buttonVariants({ variant: "destructive" })}
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default RemoveDialog;
