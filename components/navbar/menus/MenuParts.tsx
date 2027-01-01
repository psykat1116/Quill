import { useState } from "react";
import { Check, LucideIcon } from "lucide-react";

import {
  MenubarContent,
  MenubarItem,
  MenubarMenu,
  MenubarShortcut,
  MenubarSub,
  MenubarSubContent,
  MenubarSubTrigger,
  MenubarTrigger,
} from "@/components/ui/menubar";
import { cn } from "@/lib/utils";
import { shortcut } from "@/lib/shortcut";
import { useEditorStore } from "@/store/useEditorStore";

/** Go back to the text after a menu closes, unless something else opened */
const onCloseAutoFocus = (e: Event) => {
  e.preventDefault();
  const { editor, dialog, isFindOpen } = useEditorStore.getState();
  const isMenuOpen = document.querySelector(
    '[data-slot="menubar-trigger"][data-state="open"]'
  );
  if (!isMenuOpen && !dialog && !isFindOpen) {
    // Stay where the person was reading
    editor?.commands.focus(null, { scrollIntoView: false });
  }
};

interface MenuProps {
  label: string;
  children: React.ReactNode;
}

export const Menu = ({ label, children }: MenuProps) => (
  <MenubarMenu>
    <MenubarTrigger className="h-7 shrink-0 cursor-pointer rounded-md px-2.5 py-0 font-normal text-slate-700 transition-colors hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring data-[state=open]:bg-blue-100 data-[state=open]:text-blue-800">
      {label}
    </MenubarTrigger>
    <MenubarContent
      onCloseAutoFocus={onCloseAutoFocus}
      // Focus returning to the text from the last menu shouldn't close this one
      onFocusOutside={(e) => e.preventDefault()}
      className="min-w-72 max-w-[calc(100vw-1rem)] print:hidden"
    >
      {children}
    </MenubarContent>
  </MenubarMenu>
);

interface MenuItemProps {
  icon: LucideIcon;
  keys?: string;
  /** Set for settings that are on or off. A check mark replaces the icon. */
  isActive?: boolean;
  disabled?: boolean;
  variant?: "default" | "destructive";
  labelStyle?: React.CSSProperties;
  onSelect: () => void;
  children: React.ReactNode;
}

export const MenuItem = ({
  icon: Icon,
  keys,
  isActive,
  disabled,
  variant,
  labelStyle,
  onSelect,
  children,
}: MenuItemProps) => (
  <MenubarItem
    variant={variant}
    disabled={disabled}
    onSelect={onSelect}
    {...(isActive !== undefined && {
      role: "menuitemcheckbox",
      "aria-checked": isActive,
    })}
  >
    {isActive ? <Check className="text-primary" /> : <Icon />}
    <span style={labelStyle} className="whitespace-nowrap">
      {children}
    </span>
    {keys && <MenubarShortcut>{shortcut(keys)}</MenubarShortcut>}
  </MenubarItem>
);

interface SubMenuProps {
  icon: LucideIcon;
  label: string;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
}

export const SubMenu = ({
  icon: Icon,
  label,
  disabled,
  className,
  children,
}: SubMenuProps) => (
  <MenubarSub>
    <MenubarSubTrigger disabled={disabled}>
      <Icon />
      {label}
    </MenubarSubTrigger>
    <MenubarSubContent
      // Phones have no room beside the menu, so open on top of it
      sideOffset={window.innerWidth < 640 ? -272 : undefined}
      className={cn("min-w-64 max-w-[calc(100vw-1rem)] print:hidden", className)}
    >
      {children}
    </MenubarSubContent>
  </MenubarSub>
);

interface MenuGridProps {
  columns: number;
  count: number;
  getLabel: (index: number) => string;
  getClassName?: (index: number, focused: number) => string;
  onSelect: (index: number) => void;
  onFocusChange?: (index: number) => void;
  children?: (index: number) => React.ReactNode;
}

/** Menu items laid out as a grid, where the arrow keys move in all directions */
export const MenuGrid = ({
  columns,
  count,
  getLabel,
  getClassName,
  onSelect,
  onFocusChange,
  children,
}: MenuGridProps) => {
  const [focused, setFocused] = useState(-1);

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const step = {
      ArrowRight: 1,
      ArrowLeft: -1,
      ArrowDown: columns,
      ArrowUp: -columns,
    }[e.key];
    // At the left edge, let the arrow key close the submenu as usual
    if (!step || (step === -1 && focused % columns === 0)) return;
    e.preventDefault();
    e.stopPropagation();
    const isRowEnd = step === 1 && focused % columns === columns - 1;
    const next = e.currentTarget.children[focused + step];
    if (!isRowEnd && next instanceof HTMLElement) next.focus();
  };

  return (
    <div
      role="group"
      onKeyDown={onKeyDown}
      style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}
      className="grid gap-1 p-1"
    >
      {Array.from({ length: count }, (_, index) => (
        <MenubarItem
          key={index}
          aria-label={getLabel(index)}
          onSelect={() => onSelect(index)}
          onFocus={() => {
            setFocused(index);
            onFocusChange?.(index);
          }}
          className={cn(
            "aspect-square min-h-0 cursor-pointer justify-center p-0",
            getClassName?.(index, focused)
          )}
        >
          {children?.(index)}
        </MenubarItem>
      ))}
    </div>
  );
};
