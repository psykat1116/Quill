"use client";
import { toast } from "sonner";
import { useState } from "react";
import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";
import { Building2, CircleUser, Globe, Link2, Lock } from "lucide-react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Role } from "@/lib/roles";
import { api } from "@/convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Id } from "@/convex/_generated/dataModel";
import { Skeleton } from "@/components/ui/skeleton";
import { NativeSelect } from "@/components/ui/native-select";

const roles: { value: Role; label: string }[] = [
  { value: "viewer", label: "Viewer" },
  { value: "commenter", label: "Commenter" },
  { value: "editor", label: "Editor" },
];

const RoleOptions = () =>
  roles.map(({ value, label }) => (
    <option key={value} value={value}>
      {label}
    </option>
  ));

const showError = (error: unknown) =>
  toast.error(
    error instanceof ConvexError
      ? String(error.data)
      : "Couldn't change sharing. Please try again."
  );

interface RowProps {
  icon: React.ReactNode;
  title: React.ReactNode;
  detail?: string;
  children?: React.ReactNode;
}

const Row = ({ icon, title, detail, children }: RowProps) => (
  <li className="flex min-h-12 items-center gap-3">
    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600 [&_svg]:size-4">
      {icon}
    </span>
    <div className="min-w-0 flex-1">
      <div className="truncate text-sm">{title}</div>
      {detail && <p className="text-xs text-muted-foreground">{detail}</p>}
    </div>
    {children}
  </li>
);

const InviteForm = ({ documentId }: { documentId: Id<"documents"> }) => {
  const invite = useMutation(api.sharing.invite);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("viewer");
  const [isSending, setIsSending] = useState(false);

  const onSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsSending(true);
    invite({ documentId, email, role })
      .then(() => {
        setEmail("");
        toast.success("Access added. Send them the link to the document.");
      })
      .catch(showError)
      .finally(() => setIsSending(false));
  };

  return (
    <form onSubmit={onSubmit} className="flex flex-wrap gap-2 sm:flex-nowrap">
      <Input
        required
        autoFocus
        type="email"
        value={email}
        aria-label="Email address"
        placeholder="Add someone by email"
        onChange={(e) => setEmail(e.target.value)}
      />
      <NativeSelect
        value={role}
        aria-label="Role for the new person"
        className="w-36 max-sm:flex-1"
        onChange={(e) => setRole(e.target.value as Role)}
      >
        <RoleOptions />
      </NativeSelect>
      <Button type="submit" disabled={isSending}>
        Add
      </Button>
    </form>
  );
};

const Sharing = ({ documentId }: { documentId: Id<"documents"> }) => {
  const sharing = useQuery(api.sharing.get, { documentId });
  const invite = useMutation(api.sharing.invite);
  const remove = useMutation(api.sharing.remove);
  const setLinkRole = useMutation(api.sharing.setLinkRole);

  if (sharing === undefined) {
    return (
      <div className="space-y-3" role="status" aria-label="Loading">
        <Skeleton className="h-9" />
        <Skeleton className="h-12" />
        <Skeleton className="h-12" />
      </div>
    );
  }
  if (sharing === null) {
    return (
      <p className="text-sm text-muted-foreground">
        Only the owner or an admin of the organization can change sharing.
      </p>
    );
  }

  const onPersonChange = (email: string, value: string) => {
    const change =
      value === "remove"
        ? remove({ documentId, email })
        : invite({ documentId, email, role: value as Role });
    change.catch(showError);
  };

  const onLinkChange = (role: Role | null) => {
    setLinkRole({ documentId, role }).catch(showError);
  };

  return (
    <>
      <InviteForm documentId={documentId} />
      <section>
        <h3 className="mb-1 text-sm font-medium">People with access</h3>
        <ul className="max-h-60 overflow-y-auto">
          <Row
            icon={<CircleUser />}
            title={sharing.isOwner ? "You" : "Person who created it"}
          >
            <span className="px-3 text-sm text-muted-foreground">Owner</span>
          </Row>
          {sharing.isInOrganization && (
            <Row icon={<Building2 />} title="Everyone in the organization">
              <span className="px-3 text-sm text-muted-foreground">Editor</span>
            </Row>
          )}
          {sharing.people.map(({ _id, email, role }) => (
            <Row
              key={_id}
              icon={<span className="uppercase">{email[0]}</span>}
              title={email}
            >
              <NativeSelect
                value={role}
                aria-label={`Role for ${email}`}
                className="w-36"
                onChange={(e) => onPersonChange(email, e.target.value)}
              >
                <RoleOptions />
                <option value="remove">Remove access</option>
              </NativeSelect>
            </Row>
          ))}
        </ul>
      </section>
      <section>
        <h3 className="mb-1 text-sm font-medium">Link access</h3>
        <ul>
          <Row
            icon={sharing.linkRole ? <Globe /> : <Lock />}
            title={
              <div className="flex flex-wrap justify-between gap-2">
                <NativeSelect
                  value={sharing.linkRole ? "link" : "restricted"}
                  aria-label="Who can use the link"
                  className="max-w-full"
                  onChange={(e) =>
                    onLinkChange(e.target.value === "link" ? "viewer" : null)
                  }
                >
                  <option value="restricted">Only people with access</option>
                  <option value="link">Anyone with the link</option>
                </NativeSelect>
                {sharing.linkRole && (
                  <NativeSelect
                    value={sharing.linkRole}
                    aria-label="Role for anyone with the link"
                    className="w-36"
                    onChange={(e) => onLinkChange(e.target.value as Role)}
                  >
                    <RoleOptions />
                  </NativeSelect>
                )}
              </div>
            }
          />
        </ul>
        {sharing.linkRole && (
          <p className="mt-1 text-xs text-muted-foreground">
            They have to sign in to Quill first.
          </p>
        )}
      </section>
    </>
  );
};

interface ShareDialogProps {
  documentId: Id<"documents">;
  title: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const ShareDialog = ({
  documentId,
  title,
  open,
  onOpenChange,
}: ShareDialogProps) => {
  const onCopyLink = () => {
    navigator.clipboard
      .writeText(`${window.location.origin}/document/${documentId}`)
      .then(() => toast.success("Link copied"))
      .catch(() => toast.error("Couldn't copy the link."));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onClick={(e) => e.stopPropagation()}
        className="max-h-[calc(100dvh-2rem)] grid-cols-[minmax(0,1fr)] gap-5 overflow-y-auto sm:max-w-xl"
      >
        <DialogHeader>
          <DialogTitle className="truncate pr-8 leading-snug">
            Share “{title}”
          </DialogTitle>
          <DialogDescription>
            Viewers can read, commenters can also comment, and editors can
            change everything.
          </DialogDescription>
        </DialogHeader>
        <Sharing documentId={documentId} />
        <DialogFooter className="sm:justify-between">
          <Button variant="outline" onClick={onCopyLink}>
            <Link2 />
            Copy link
          </Button>
          <DialogClose asChild>
            <Button>Done</Button>
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default ShareDialog;
