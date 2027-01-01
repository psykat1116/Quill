import * as React from "react";
import { ChevronDown } from "lucide-react";

import { cn } from "@/lib/utils";

/** The browser's own select, styled like the other fields */
function NativeSelect({
  className,
  ...props
}: React.ComponentProps<"select">) {
  return (
    <span className={cn("relative inline-flex shrink-0", className)}>
      <select
        className="h-9 w-full cursor-pointer appearance-none truncate rounded-md border border-input bg-white pl-3 pr-8 text-sm outline-none transition-colors hover:bg-slate-50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50"
        {...props}
      />
      <ChevronDown
        aria-hidden="true"
        className="pointer-events-none absolute right-2.5 top-1/2 size-4 -translate-y-1/2 text-slate-500"
      />
    </span>
  );
}

export { NativeSelect };
