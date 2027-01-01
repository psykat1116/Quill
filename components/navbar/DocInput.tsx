import { toast } from "sonner";
import { useRef, useState } from "react";
import { useMutation } from "convex/react";
import { useStatus, useSyncStatus } from "@liveblocks/react";
import { CloudCheck, CloudOff, RefreshCw } from "lucide-react";

import { useAccess } from "@/hook/useAccess";
import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

interface DocInputProps {
  title: string;
  id: Id<"documents">;
}

const SaveStatus = ({ isRenaming }: { isRenaming: boolean }) => {
  const status = useStatus();
  const syncStatus = useSyncStatus({ smooth: true });

  let label = "Saved";
  let Icon = CloudCheck;
  if (status === "disconnected") {
    label = "Offline";
    Icon = CloudOff;
  } else if (status !== "connected") {
    label = "Connecting…";
    Icon = RefreshCw;
  } else if (isRenaming || syncStatus === "synchronizing") {
    label = "Saving…";
    Icon = RefreshCw;
  }

  return (
    <span
      role="status"
      className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground"
    >
      <Icon aria-hidden="true" className="size-4" />
      <span className="sr-only sm:not-sr-only">{label}</span>
    </span>
  );
};

const DocInput = ({ title, id }: DocInputProps) => {
  const { canManage } = useAccess();
  const update = useMutation(api.documents.updateById);
  const [isPending, setIsPending] = useState(false);
  // Only set while someone is editing the title
  const [draft, setDraft] = useState<string | null>(null);
  const isCancelled = useRef(false);
  const value = draft ?? title;

  const handleBlur = () => {
    const newTitle = draft?.trim();
    if (isCancelled.current || !newTitle || newTitle === title) {
      isCancelled.current = false;
      setDraft(null);
      return;
    }

    setIsPending(true);
    update({ id, title: newTitle })
      .catch(() => {
        toast.error("Couldn't rename. Only the owner or an admin can do this.");
      })
      .finally(() => {
        setIsPending(false);
        setDraft(null);
      });
  };

  return (
    <div className="flex min-w-0 items-center gap-2">
      {/* The hidden copy of the title makes the field as wide as its text */}
      <div className="relative h-7 min-w-16 max-w-[50vw] overflow-hidden sm:max-w-md">
        <span
          aria-hidden="true"
          className="invisible whitespace-pre px-2 text-lg leading-7"
        >
          {value}
        </span>
        <input
          value={value}
          aria-label="Document title"
          readOnly={!canManage}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={handleBlur}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.currentTarget.blur();
            if (e.key === "Escape") {
              isCancelled.current = true;
              e.currentTarget.blur();
            }
          }}
          className="absolute inset-0 w-full truncate rounded-md border border-transparent bg-transparent px-1.5 text-lg outline-none focus:border-primary not-read-only:hover:border-input"
        />
      </div>
      <SaveStatus isRenaming={isPending} />
    </div>
  );
};

export default DocInput;
