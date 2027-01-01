import { FaCaretRight } from "react-icons/fa";
import { useRef, useState } from "react";
import { useMutation } from "@liveblocks/react";

import {
  DEFAULT_MARGIN,
  MIN_CONTENT_HEIGHT,
  PAGE_GAP,
  RULER_HEIGHT,
  RULER_TICK,
} from "@/constant";
import { useAccess } from "@/hook/useAccess";
import { usePageSetup } from "@/hook/usePageSetup";
import { useViewStore } from "@/store/useViewStore";

// The horizontal ruler and the space below it, in Editor.tsx
const PAGES_TOP = RULER_HEIGHT + 16;

interface MarkerProps {
  label: string;
  edge: "top" | "bottom";
  value: number;
  max: number;
  onChange: (value: number) => void;
}

const Marker = ({ label, edge, value, max, onChange }: MarkerProps) => {
  const zoom = useViewStore((state) => state.zoom);
  const start = useRef({ y: 0, value: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const direction = edge === "top" ? 1 : -1;

  const change = (next: number) =>
    onChange(Math.round(Math.max(0, Math.min(next, max))));

  return (
    <div
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-orientation="vertical"
      aria-valuemin={0}
      aria-valuemax={max}
      aria-valuenow={value}
      title={`${label}: drag to move, double-click to reset`}
      style={{ [edge]: value }}
      onPointerDown={(e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        start.current = { y: e.clientY, value };
        setIsDragging(true);
      }}
      onPointerMove={(e) => {
        if (!isDragging) return;
        const moved = (e.clientY - start.current.y) / zoom;
        change(start.current.value + moved * direction);
      }}
      onPointerUp={() => setIsDragging(false)}
      onPointerCancel={() => setIsDragging(false)}
      onDoubleClick={() => change(DEFAULT_MARGIN)}
      onKeyDown={(e) => {
        const step = { ArrowDown: direction, ArrowUp: -direction }[e.key];
        if (!step) return;
        e.preventDefault();
        change(value + step * (e.shiftKey ? 10 : 1));
      }}
      className={`absolute left-0 z-[5] flex h-4 w-full cursor-ns-resize touch-none items-center rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-ring ${
        edge === "top" ? "-mt-2" : "-mb-2"
      }`}
    >
      <FaCaretRight className="ml-auto fill-primary" />
      {isDragging && (
        // Ends before the edge of the window, so it doesn't widen the page
        <span
          style={{ width: `calc((100vw - 4rem) / ${zoom})` }}
          className="pointer-events-none absolute left-6 h-px bg-primary"
        />
      )}
    </div>
  );
};

interface VerticalRulerProps {
  pageCount: number;
}

const VerticalRuler = ({ pageCount }: VerticalRulerProps) => {
  const zoom = useViewStore((state) => state.zoom);
  const { canEdit } = useAccess();
  const { height, topMargin, bottomMargin } = usePageSetup();
  const ticks = Array.from(
    { length: Math.floor(height / RULER_TICK) + 1 },
    (_, i) => i
  );
  const setTopMargin = useMutation(({ storage }, value: number) => {
    storage.set("topMargin", value);
  }, []);
  const setBottomMargin = useMutation(({ storage }, value: number) => {
    storage.set("bottomMargin", value);
  }, []);

  const rulers = Array.from({ length: pageCount }, (_, page) => (
    <div
      key={page}
      style={{ top: page * (height + PAGE_GAP), height }}
      className="absolute inset-x-0 select-none border-r border-slate-300"
    >
      {ticks.map((tick) => (
        <div
          key={tick}
          style={{ top: tick * RULER_TICK }}
          className={`absolute right-0 h-px bg-slate-400 ${
            tick % 10 === 0 ? "w-2" : tick % 5 === 0 ? "w-1.5" : "w-1"
          }`}
        >
          {tick % 10 === 0 && tick > 0 && (
            <span className="absolute right-2.5 -translate-y-1/2 text-[10px] leading-none text-slate-500">
              {tick}
            </span>
          )}
        </div>
      ))}
      {canEdit && (
        <>
          <Marker
            edge="top"
            label="Top margin"
            value={topMargin}
            max={height - bottomMargin - MIN_CONTENT_HEIGHT}
            onChange={setTopMargin}
          />
          <Marker
            edge="bottom"
            label="Bottom margin"
            value={bottomMargin}
            max={height - topMargin - MIN_CONTENT_HEIGHT}
            onChange={setBottomMargin}
          />
        </>
      )}
    </div>
  ));

  // Stays at the left edge of the window when the page scrolls sideways
  return (
    <div
      style={{ width: RULER_HEIGHT * zoom }}
      className="sticky left-0 z-[5] shrink-0 bg-canvas print:hidden"
    >
      <div
        style={{ width: RULER_HEIGHT, scale: zoom === 1 ? undefined : zoom }}
        className="origin-top-left"
      >
        <div className="relative" style={{ top: PAGES_TOP }}>
          {rulers}
        </div>
      </div>
    </div>
  );
};

export default VerticalRuler;
