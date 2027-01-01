import { Check, ChevronDown, LucideIcon } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";
import { useEditorStore } from "@/store/useEditorStore";
import ToolbarButton from "@/components/tools/ToolbarButton";

interface ToolbarMenuProps {
  label: string;
  icon?: LucideIcon;
  /** Shown in the button instead of an icon, such as the current font */
  value?: React.ReactNode;
  className?: string;
  contentClassName?: string;
  onOpenChange?: (open: boolean) => void;
  children: React.ReactNode;
}

const ToolbarMenu = ({
  label,
  icon,
  value,
  className,
  contentClassName,
  onOpenChange,
  children,
}: ToolbarMenuProps) => {
  const { editor } = useEditorStore();

  return (
    <DropdownMenu onOpenChange={onOpenChange}>
      <DropdownMenuTrigger asChild>
        <ToolbarButton label={label} icon={icon} className={className}>
          {value}
          <ChevronDown className="ml-0.5 size-3 shrink-0 text-slate-500" />
        </ToolbarButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className={contentClassName}
        // Go back to the text, not the button, so people can keep typing
        onCloseAutoFocus={(e) => {
          if (!editor) return;
          e.preventDefault();
          editor.commands.focus(null, { scrollIntoView: false });
        }}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

interface ToolbarMenuItemProps {
  icon?: LucideIcon;
  isActive?: boolean;
  disabled?: boolean;
  style?: React.CSSProperties;
  onSelect: () => void;
  children: React.ReactNode;
}

export const ToolbarMenuItem = ({
  icon: Icon,
  isActive = false,
  disabled,
  style,
  onSelect,
  children,
}: ToolbarMenuItemProps) => {
  return (
    <DropdownMenuItem
      disabled={disabled}
      onSelect={onSelect}
      aria-current={isActive || undefined}
      className="min-w-44"
    >
      {Icon && <Icon className="size-4" />}
      <span className="flex-1" style={style}>
        {children}
      </span>
      <Check className={cn("size-4 text-primary", !isActive && "invisible")} />
    </DropdownMenuItem>
  );
};

export default ToolbarMenu;
