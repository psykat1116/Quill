import { PaginationStatus } from "convex/react";
import { FileText, SearchX } from "lucide-react";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import DocRow from "@/components/home/DocRow";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Doc } from "@/convex/_generated/dataModel";

const PAGE_SIZE = 10;

export type DocView = "mine" | "shared";

interface DocTableProps {
  view: DocView;
  /** Missing while the page loads */
  onViewChange?: (view: DocView) => void;
  status: PaginationStatus;
  /** Left out while it is still loading */
  heading?: string;
  search?: string;
  documents?: Doc<"documents">[];
  loadMore?: (numItem: number) => void;
  onClearSearch?: () => void;
}

const SkeletonRows = () =>
  Array.from({ length: 5 }, (_, i) => (
    <TableRow key={i} className="hover:bg-transparent">
      <TableCell colSpan={4} className="px-4 py-4">
        <div className="flex items-center gap-3">
          <Skeleton className="size-5" />
          <Skeleton className="h-5 w-1/3" />
        </div>
      </TableCell>
    </TableRow>
  ));

const DocTable = ({
  view,
  onViewChange,
  status,
  heading,
  search,
  documents = [],
  loadMore,
  onClearSearch,
}: DocTableProps) => {
  const views: { value: DocView; label: React.ReactNode }[] = [
    { value: "mine", label: heading ?? <Skeleton className="h-5 w-28" /> },
    { value: "shared", label: "Shared with me" },
  ];
  const isLoading = status === "LoadingFirstPage";
  const isEmpty = !isLoading && documents.length === 0;
  const EmptyIcon = search ? SearchX : FileText;

  return (
    <section
      aria-labelledby="documents-heading"
      className="mx-auto max-w-6xl px-4 py-8 sm:px-6"
    >
      <div className="mb-4 flex min-h-9 items-center justify-between gap-4">
        <h1 id="documents-heading" className="truncate text-xl font-semibold">
          {search ? `Results for “${search}”` : "Documents"}
        </h1>
        {search && (
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            Clear search
          </Button>
        )}
      </div>

      <div role="group" aria-label="Show" className="mb-4 flex gap-6 border-b">
        {views.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={view === value}
            onClick={() => onViewChange?.(value)}
            className="-mb-px min-h-10 cursor-pointer truncate border-b-2 border-transparent text-sm text-muted-foreground outline-none transition-colors hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 aria-pressed:border-primary aria-pressed:font-medium aria-pressed:text-primary"
          >
            {label}
          </button>
        ))}
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center rounded-lg border px-6 py-16 text-center">
          <EmptyIcon
            aria-hidden="true"
            className="size-8 text-muted-foreground"
          />
          <h2 className="mt-4 font-medium">
            {search
              ? "No matching documents"
              : view === "shared"
                ? "Nothing shared with you yet"
                : "No documents yet"}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {search
              ? "Search looks at titles only. Try a different word."
              : view === "shared"
                ? "Documents that people share with your email address appear here."
                : "Choose a blank page or a template above to get started."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-lg border" aria-busy={isLoading}>
          <Table>
            <TableHeader className="bg-canvas">
              <TableRow className="hover:bg-transparent">
                <TableHead className="w-full pl-4 text-muted-foreground">
                  Name
                </TableHead>
                <TableHead className="hidden min-w-40 text-muted-foreground md:table-cell">
                  Location
                </TableHead>
                <TableHead className="hidden min-w-36 text-muted-foreground md:table-cell">
                  Created
                </TableHead>
                <TableHead>
                  <span className="sr-only">Actions</span>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <SkeletonRows />
              ) : (
                documents.map((doc) => (
                  <DocRow
                    key={doc._id}
                    document={doc}
                    isShared={view === "shared"}
                  />
                ))
              )}
            </TableBody>
          </Table>
        </div>
      )}

      {(status === "CanLoadMore" || status === "LoadingMore") && (
        <div className="mt-4 flex justify-center">
          <Button
            variant="outline"
            disabled={status === "LoadingMore"}
            onClick={() => loadMore?.(PAGE_SIZE)}
          >
            {status === "LoadingMore" ? "Loading…" : "Load more"}
          </Button>
        </div>
      )}
    </section>
  );
};

export default DocTable;
