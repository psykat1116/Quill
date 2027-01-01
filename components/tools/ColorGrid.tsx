import { Check } from "lucide-react";

import { DropdownMenuItem } from "@/components/ui/dropdown-menu";

const swatches = [
  ["Black", "#000000"], ["Dark gray", "#475569"], ["Gray", "#94a3b8"], ["Light gray", "#cbd5e1"], ["Pale gray", "#f1f5f9"], ["White", "#ffffff"],
  ["Red", "#dc2626"], ["Orange", "#ea580c"], ["Yellow", "#facc15"], ["Green", "#16a34a"], ["Blue", "#2563eb"], ["Purple", "#9333ea"],
  ["Light red", "#fca5a5"], ["Light orange", "#fdba74"], ["Light yellow", "#fde68a"], ["Light green", "#86efac"], ["Light blue", "#93c5fd"], ["Light purple", "#d8b4fe"],
  ["Dark red", "#7f1d1d"], ["Dark orange", "#7c2d12"], ["Dark yellow", "#713f12"], ["Dark green", "#14532d"], ["Dark blue", "#1e3a8a"], ["Dark purple", "#581c87"],
];

interface ColorGridProps {
  value?: string;
  resetLabel: string;
  onChange: (color: string) => void;
  onReset: () => void;
}

const ColorGrid = ({ value, resetLabel, onChange, onReset }: ColorGridProps) => {
  return (
    <>
      <DropdownMenuItem onSelect={onReset}>{resetLabel}</DropdownMenuItem>
      <div className="grid grid-cols-6 gap-1 p-1">
        {swatches.map(([name, color]) => (
          <DropdownMenuItem
            key={color}
            title={name}
            aria-label={name}
            onSelect={() => onChange(color)}
            style={{ backgroundColor: color }}
            className="size-7 justify-center rounded-md border border-black/15 p-0 focus:ring-2 focus:ring-ring"
          >
            {value === color && (
              <Check className="size-4 text-white mix-blend-difference" />
            )}
          </DropdownMenuItem>
        ))}
      </div>
      <label className="flex cursor-pointer items-center justify-between rounded-sm px-2 py-1.5 text-sm hover:bg-accent">
        Custom color
        <input
          type="color"
          value={/^#[0-9a-f]{6}$/i.test(value ?? "") ? value : "#000000"}
          onChange={(e) => onChange(e.target.value)}
          className="h-6 w-9 cursor-pointer"
        />
      </label>
    </>
  );
};

export default ColorGrid;
