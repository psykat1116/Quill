import Link from "next/link";
import { format } from "date-fns";
import { useRouter } from "next/navigation";
import { Building2, CircleUser, FileText, Users } from "lucide-react";

import DocMenu from "@/components/home/DocMenu";
import { Doc } from "@/convex/_generated/dataModel";
import { TableCell, TableRow } from "@/components/ui/table";

interface DocRowProps {
  document: Doc<"documents">;
  /** Someone else shared it with this person */
  isShared: boolean;
}

const DocRow = ({ document, isShared }: DocRowProps) => {
  const router = useRouter();
  const href = `/document/${document._id}`;
  const createdAt = format(new Date(document._creationTime), "MMM d, yyyy");
  const [LocationIcon, location] = isShared
    ? [Users, "Shared with you"]
    : document.organizationId
      ? [Building2, "Organization"]
      : [CircleUser, "Personal"];

  return (
    <TableRow className="cursor-pointer" onClick={() => router.push(href)}>
      <TableCell className="w-full max-w-0 py-3 pl-4">
        <div className="flex items-center gap-3">
          <FileText aria-hidden="true" className="size-5 shrink-0 text-primary" />
          <div className="min-w-0">
            <Link
              href={href}
              onClick={(e) => e.stopPropagation()}
              className="block truncate rounded-sm font-medium outline-none hover:underline focus-visible:ring-[3px] focus-visible:ring-ring/50"
            >
              {document.title}
            </Link>
            <p className="mt-0.5 text-xs text-muted-foreground md:hidden">
              {createdAt}
            </p>
          </div>
        </div>
      </TableCell>
      <TableCell className="hidden pr-10 text-muted-foreground md:table-cell">
        <span className="flex items-center gap-2">
          <LocationIcon aria-hidden="true" className="size-4" />
          {location}
        </span>
      </TableCell>
      <TableCell className="hidden pr-10 text-muted-foreground md:table-cell">
        {createdAt}
      </TableCell>
      {/* Menu and dialog clicks must not open the document */}
      <TableCell className="pr-3" onClick={(e) => e.stopPropagation()}>
        <DocMenu
          documentId={document._id}
          title={document.title}
          isShared={isShared}
          onNewTab={() => window.open(href, "_blank")}
        />
      </TableCell>
    </TableRow>
  );
};

export default DocRow;
