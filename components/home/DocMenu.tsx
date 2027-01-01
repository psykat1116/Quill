import { toast } from "sonner";
import { useState } from "react";
import { useMutation } from "convex/react";
import {
  ExternalLink,
  FilePen,
  MoreVertical,
  Trash2,
  UserPlus,
  X,
} from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";
import ShareDialog from "@/components/modal/ShareDialog";
import RemoveDialog from "@/components/modal/RemoveDialog";
import RenameDialog from "@/components/modal/RenameDialog";

interface DocMenuProps {
  documentId: Id<"documents">;
  title: string;
  isShared: boolean;
  onNewTab: () => void;
}

const DocMenu = ({ documentId, title, isShared, onNewTab }: DocMenuProps) => {
  const leave = useMutation(api.sharing.remove);
  const [dialog, setDialog] = useState<"share" | "rename" | "remove" | null>(
    null
  );

  const getProps = (name: typeof dialog) => ({
    documentId,
    open: dialog === name,
    onOpenChange: (open: boolean) => setDialog(open ? name : null),
  });

  const onLeave = () => {
    leave({ documentId })
      .then(() => toast.success("Removed from your list"))
      .catch(() => toast.error("Couldn't remove it. Please try again."));
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            variant="ghost"
            className="text-muted-foreground"
            aria-label={`Actions for ${title}`}
          >
            <MoreVertical className="size-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          <DropdownMenuItem onSelect={onNewTab}>
            <ExternalLink />
            Open in new tab
          </DropdownMenuItem>
          {isShared ? (
            <DropdownMenuItem onSelect={onLeave}>
              <X />
              Remove from my list
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem onSelect={() => setDialog("share")}>
                <UserPlus />
                Share
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setDialog("rename")}>
                <FilePen />
                Rename
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                variant="destructive"
                onSelect={() => setDialog("remove")}
              >
                <Trash2 />
                Delete
              </DropdownMenuItem>
            </>
          )}
        </DropdownMenuContent>
      </DropdownMenu>
      <ShareDialog title={title} {...getProps("share")} />
      {/* The key starts the field from the current title */}
      <RenameDialog key={title} title={title} {...getProps("rename")} />
      <RemoveDialog {...getProps("remove")} />
    </>
  );
};

export default DocMenu;
