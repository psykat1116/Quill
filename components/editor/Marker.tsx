import { FaCaretDown } from "react-icons/fa";

import { cn } from "@/lib/utils";

interface MarkerProps {
  position: number;
  isLeft?: boolean;
  isDragging: boolean;
  onMouseDown: () => void;
  onDoubleClick: () => void;
}

const Marker = ({
  position,
  isLeft = false,
  isDragging,
  onMouseDown,
  onDoubleClick,
}: MarkerProps) => {
  return (
    <div
      style={{ [isLeft ? "left" : "right"]: `${position}px` }}
      onMouseDown={onMouseDown}
      onDoubleClick={onDoubleClick}
      title={`${isLeft ? "Left" : "Right"} margin: drag to move, double-click to reset`}
      className={cn(
        "absolute top-0 w-4 h-full cursor-ew-resize z-[5]",
        isLeft ? "-ml-2" : "-mr-2"
      )}
    >
      <FaCaretDown className="absolute left-1/2 top-0 h-full fill-primary transform -translate-x-1/2" />
      <div
        className="absolute left-1/2 top-4 transform -translate-x-1/2 transition-opacity duration-150"
        style={{
          height: "100vh",
          width: "1px",
          transform: "scaleX(0.5)",
          backgroundColor: "var(--primary)",
          display: isDragging ? "block" : "none",
        }}
      />
    </div>
  );
};

export default Marker;
