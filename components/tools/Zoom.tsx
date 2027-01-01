import { useViewStore, ZOOM_LEVELS } from "@/store/useViewStore";
import ToolbarMenu, { ToolbarMenuItem } from "@/components/tools/ToolbarMenu";

const Zoom = () => {
  const { zoom, setZoom } = useViewStore();

  return (
    <ToolbarMenu
      label="Zoom"
      className="w-17 justify-between px-2"
      value={<span className="tabular-nums">{Math.round(zoom * 100)}%</span>}
    >
      {ZOOM_LEVELS.map((level) => (
        <ToolbarMenuItem
          key={level}
          isActive={zoom === level}
          onSelect={() => setZoom(level)}
        >
          {Math.round(level * 100)}%
        </ToolbarMenuItem>
      ))}
    </ToolbarMenu>
  );
};

export default Zoom;
