"use client";
import { useState } from "react";
import { useMutation } from "@liveblocks/react";

import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { usePageSetup } from "@/hook/usePageSetup";
import { NativeSelect } from "@/components/ui/native-select";
import { MARGIN_PRESETS, PAGE_SIZES, PageSize } from "@/constant";

const orientations = [
  { value: "portrait", label: "Portrait" },
  { value: "landscape", label: "Landscape" },
] as const;

type Orientation = (typeof orientations)[number]["value"];

const PageSetupForm = ({ onClose }: { onClose: () => void }) => {
  const current = usePageSetup();
  const margins = [
    current.leftMargin,
    current.rightMargin,
    current.topMargin,
    current.bottomMargin,
  ];
  const preset = MARGIN_PRESETS.find(({ value }) =>
    margins.every((margin) => margin === value)
  );

  const [pageSize, setPageSize] = useState<PageSize>(current.pageSize);
  const [orientation, setOrientation] = useState<Orientation>(
    current.orientation
  );
  // Null keeps margins that were set on the rulers
  const [margin, setMargin] = useState<number | null>(preset?.value ?? null);

  const save = useMutation(
    (
      { storage },
      size: PageSize,
      direction: Orientation,
      newMargin: number | null
    ) => {
      storage.set("pageSize", size);
      storage.set("orientation", direction);
      if (newMargin === null) return;
      storage.set("leftMargin", newMargin);
      storage.set("rightMargin", newMargin);
      storage.set("topMargin", newMargin);
      storage.set("bottomMargin", newMargin);
    },
    []
  );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        save(pageSize, orientation, margin);
        onClose();
      }}
    >
      <DialogHeader>
        <DialogTitle>Page setup</DialogTitle>
        <DialogDescription>
          Applies to the whole document, for everyone.
        </DialogDescription>
      </DialogHeader>
      <div className="my-5 space-y-5">
        <label className="block space-y-2 text-sm font-medium">
          <span>Paper size</span>
          <NativeSelect
            value={pageSize}
            className="w-full font-normal"
            onChange={(e) => setPageSize(e.target.value as PageSize)}
          >
            {(Object.keys(PAGE_SIZES) as PageSize[]).map((size) => (
              <option key={size} value={size}>
                {PAGE_SIZES[size].label}
              </option>
            ))}
          </NativeSelect>
        </label>
        <fieldset>
          <legend className="mb-2 text-sm font-medium">Orientation</legend>
          <div className="grid grid-cols-2 gap-2">
            {orientations.map(({ value, label }) => (
              <label
                key={value}
                className="flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2.5 text-sm has-checked:border-primary has-checked:bg-blue-50 has-focus-visible:ring-2 has-focus-visible:ring-ring"
              >
                <input
                  type="radio"
                  name="orientation"
                  checked={orientation === value}
                  onChange={() => setOrientation(value)}
                  className="size-4 accent-primary outline-none"
                />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <label className="block space-y-2 text-sm font-medium">
          <span>Margins</span>
          <NativeSelect
            value={margin ?? "custom"}
            className="w-full font-normal"
            onChange={(e) =>
              setMargin(
                e.target.value === "custom" ? null : Number(e.target.value)
              )
            }
          >
            {!preset && <option value="custom">As set on the rulers</option>}
            {MARGIN_PRESETS.map(({ label, value }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </NativeSelect>
        </label>
      </div>
      <DialogFooter>
        <DialogClose asChild>
          <Button type="button" variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button type="submit">Apply</Button>
      </DialogFooter>
    </form>
  );
};

interface PageSetupDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

const PageSetupDialog = ({ open, onOpenChange }: PageSetupDialogProps) => {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <PageSetupForm onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
};

export default PageSetupDialog;
