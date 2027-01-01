import { LucideIcon } from "lucide-react";

import { cn } from "@/lib/utils";

interface ToolbarButtonProps extends React.ComponentProps<"button"> {
  label: string;
  icon?: LucideIcon;
  isActive?: boolean;
}

const ToolbarButton = ({
  label,
  icon: Icon,
  isActive,
  className,
  children,
  ...props
}: ToolbarButtonProps) => {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={isActive}
      className={cn(
        "flex h-8 min-w-8 shrink-0 cursor-pointer items-center justify-center rounded-md px-1.5 text-sm text-slate-700 outline-none transition-colors hover:bg-slate-200 focus-visible:ring-2 focus-visible:ring-ring data-[state=open]:bg-slate-200",
        isActive && "bg-blue-100 text-blue-800 hover:bg-blue-200",
        className
      )}
      {...props}
    >
      {Icon && <Icon className="size-4" />}
      {children}
    </button>
  );
};

export default ToolbarButton;
