import {
  ListTree,
  Maximize,
  MessageSquare,
  RulerDimensionLine,
  WholeWord,
  ZoomIn,
} from "lucide-react";
import { toast } from "sonner";

import { useViewStore, ZOOM_LEVELS } from "@/store/useViewStore";
import { MenubarSeparator } from "@/components/ui/menubar";
import { MenuItem, SubMenu } from "@/components/navbar/menus/MenuParts";

const ViewMenu = () => {
  const view = useViewStore();

  const onFullScreen = () => {
    const change = document.fullscreenElement
      ? document.exitFullscreen()
      : document.documentElement.requestFullscreen?.();
    if (change) change.catch(() => toast.error("Couldn't change full screen."));
    else toast.error("This browser doesn't support full screen.");
  };

  return (
    <>
      <SubMenu icon={ZoomIn} label="Zoom" className="min-w-44">
        {ZOOM_LEVELS.map((level) => (
          <MenuItem
            key={level}
            icon={ZoomIn}
            isActive={view.zoom === level}
            onSelect={() => view.setZoom(level)}
          >
            {Math.round(level * 100)}%
          </MenuItem>
        ))}
      </SubMenu>
      <MenubarSeparator />
      <MenuItem
        icon={ListTree}
        isActive={view.showOutline}
        onSelect={() => view.toggle("showOutline")}
      >
        Show outline
      </MenuItem>
      <MenuItem
        icon={RulerDimensionLine}
        isActive={view.showRuler}
        onSelect={() => view.toggle("showRuler")}
      >
        Show rulers
      </MenuItem>
      <MenuItem
        icon={MessageSquare}
        isActive={view.showComments}
        onSelect={() => view.toggle("showComments")}
      >
        Show comments
      </MenuItem>
      <MenuItem
        icon={WholeWord}
        isActive={view.showWordCount}
        onSelect={() => view.toggle("showWordCount")}
      >
        Show word count
      </MenuItem>
      <MenubarSeparator />
      <MenuItem
        icon={Maximize}
        isActive={!!document.fullscreenElement}
        onSelect={onFullScreen}
      >
        Full screen
      </MenuItem>
    </>
  );
};

export default ViewMenu;
