import Image from "next/image";
import { Skeleton } from "@/components/ui/skeleton";

const lineWidths = ["w-full", "w-11/12", "w-full", "w-4/5"];

const Paragraph = () => (
  <div className="space-y-3">
    {lineWidths.map((width, i) => (
      <Skeleton key={i} className={`h-4 ${width}`} />
    ))}
  </div>
);

const DocumentSkeleton = () => {
  return (
    <div className="min-h-dvh bg-canvas">
      <p role="status" className="sr-only">
        Opening document
      </p>
      <div className="flex flex-col gap-2 border-b bg-white px-3 py-2 sm:px-4">
        <div className="flex h-14 items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Image
              src="/logo.svg"
              alt=""
              width={36}
              height={36}
              className="m-1"
            />
            <div className="space-y-2">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="h-4 w-72 max-w-[40vw]" />
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Skeleton className="hidden h-7 w-28 lg:block" />
            <Skeleton className="size-7 rounded-full" />
          </div>
        </div>
        <Skeleton className="h-10 rounded-lg" />
      </div>
      <div className="overflow-hidden px-4 pt-10">
        <div className="mx-auto min-h-[1054px] max-w-[816px] space-y-8 border border-slate-200 bg-white px-6 py-10 shadow-sm sm:px-14">
          <Skeleton className="h-8 w-1/2" />
          <Paragraph />
          <Skeleton className="h-6 w-1/3" />
          <Paragraph />
        </div>
      </div>
    </div>
  );
};

export default DocumentSkeleton;
