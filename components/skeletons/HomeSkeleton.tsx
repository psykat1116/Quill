import Image from "next/image";

import { featuredTemplates } from "@/lib/templates";
import DocTable from "@/components/home/DocTable";
import { Skeleton } from "@/components/ui/skeleton";

const HomeSkeleton = () => {
  return (
    <div className="min-h-dvh bg-white">
      <p role="status" className="sr-only">
        Loading your documents
      </p>
      <div className="border-b bg-white">
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6 md:flex-nowrap">
          <div className="flex shrink-0 items-center gap-2 lg:w-60">
            <Image src="/logo.svg" alt="" width={32} height={32} />
            <span className="text-xl font-semibold">Quill</span>
          </div>
          <Skeleton className="order-last h-11 w-full rounded-lg md:order-none md:max-w-2xl md:flex-1" />
          <div className="flex shrink-0 items-center justify-end gap-3 lg:w-60">
            <Skeleton className="h-7 w-28" />
            <Skeleton className="size-7 rounded-full" />
          </div>
        </div>
      </div>
      <div className="border-b bg-canvas">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="mb-4 flex h-8 items-center">
            <Skeleton className="h-5 w-44" />
          </div>
          <div className="-ml-4 flex overflow-hidden">
            {featuredTemplates.map(({ id }) => (
              <div
                key={id}
                className="shrink-0 basis-[42%] pl-4 sm:basis-[28%] md:basis-1/5 xl:basis-[14.2857%]"
              >
                <div className="p-0.5">
                  <Skeleton className="aspect-[17/22]" />
                  <Skeleton className="mb-0.5 mt-2.5 h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
      <DocTable view="mine" status="LoadingFirstPage" />
    </div>
  );
};

export default HomeSkeleton;
