import { useRef, useState } from "react";
import { useMutation } from "@liveblocks/react";

import Marker from "@/components/editor/Marker";
import { useAccess } from "@/hook/useAccess";
import { usePageSetup } from "@/hook/usePageSetup";
import { useViewStore } from "@/store/useViewStore";
import { DEFAULT_MARGIN, MIN_GAP, RULER_TICK } from "@/constant";

const Ruler = () => {
  const zoom = useViewStore((state) => state.zoom);
  const { canEdit } = useAccess();
  const { width, leftMargin, rightMargin } = usePageSetup();
  const markers = Array.from(
    { length: Math.floor(width / RULER_TICK) + 1 },
    (_, i) => i
  );
  const setLeftMargin = useMutation(({ storage }, position: number) => {
    storage.set("leftMargin", position);
  }, []);
  const setRightMargin = useMutation(({ storage }, position: number) => {
    storage.set("rightMargin", position);
  }, []);

  const rulerRef = useRef<HTMLDivElement>(null);
  const [isDraggingLeft, setIsDraggingLeft] = useState(false);
  const [isDraggingRight, setIsDraggingRight] = useState(false);

  const handleMouseMove = (e: React.MouseEvent) => {
    if ((isDraggingLeft || isDraggingRight) && rulerRef.current) {
      const container = rulerRef.current.querySelector("#ruler-container");

      if (container) {
        const containerRect = container.getBoundingClientRect();
        const relativeX = (e.clientX - containerRect.left) / zoom;
        const rawPosition = Math.max(10, Math.min(relativeX, width));

        if (isDraggingLeft) {
          const maxLeftPosition = width - rightMargin - MIN_GAP;
          const newLeftPosition = Math.min(rawPosition, maxLeftPosition);
          setLeftMargin(newLeftPosition);
        } else if (isDraggingRight) {
          const maxRightPosition = width - leftMargin - MIN_GAP;
          const newRightPosition = Math.max(width - rawPosition, 0);
          const contraintedRightPosition = Math.min(
            newRightPosition,
            maxRightPosition
          );
          setRightMargin(contraintedRightPosition);
        }
      }
    }
  };

  const handleMouseUp = () => {
    setIsDraggingLeft(false);
    setIsDraggingRight(false);
  };

  return (
    <div
      ref={rulerRef}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      className="w-full mx-auto h-6 border-b border-slate-300 flex items-end relative select-none print:hidden"
    >
      <div id="ruler-container" className="w-full h-full relative">
        {canEdit && (
          <>
            <Marker
              position={leftMargin}
              isLeft
              isDragging={isDraggingLeft}
              onMouseDown={() => setIsDraggingLeft(true)}
              onDoubleClick={() => setLeftMargin(DEFAULT_MARGIN)}
            />
            <Marker
              position={rightMargin}
              isDragging={isDraggingRight}
              onMouseDown={() => setIsDraggingRight(true)}
              onDoubleClick={() => setRightMargin(DEFAULT_MARGIN)}
            />
          </>
        )}
        <div className="absolute inset-x-0 bottom-0 h-full">
          <div className="relative h-full w-full">
            {markers.map((m) => {
              const pos = m * RULER_TICK;
              return (
                <div
                  key={m}
                  className="absolute bottom-0"
                  style={{ left: `${pos}px` }}
                >
                  {m % 10 === 0 && (
                    <>
                      <div className="absolute bottom-0 w-[1px] h-2 bg-slate-400" />
                      <span className="absolute bottom-2 text-[10px] text-slate-500 transform -translate-x-1/2">
                        {m}
                      </span>
                    </>
                  )}
                  {m % 5 === 0 && m % 10 !== 0 && (
                    <div className="absolute bottom-0 w-[1px] h-1.5 bg-slate-400" />
                  )}
                  {m % 5 !== 0 && (
                    <div className="absolute bottom-0 w-[1px] h-1 bg-slate-400" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Ruler;
