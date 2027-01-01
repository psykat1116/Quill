import { useStorage } from "@liveblocks/react";

import {
  DEFAULT_MARGIN,
  MIN_CONTENT_HEIGHT,
  MIN_GAP,
  PAGE_SIZES,
} from "@/constant";

/** Shrinks a pair of margins that leave too little room, such as after turning the page */
const fit = (first: number, second: number, available: number) => {
  const scale = Math.min(1, available / (first + second || 1));
  return [Math.floor(first * scale), Math.floor(second * scale)];
};

/** Page size and margins, shared by everyone in the document */
export const usePageSetup = () => {
  // Older documents have none of these except the left and right margins
  const pageSize = useStorage((root) => root.pageSize) ?? "letter";
  const orientation = useStorage((root) => root.orientation) ?? "portrait";
  const left = useStorage((root) => root.leftMargin) ?? DEFAULT_MARGIN;
  const right = useStorage((root) => root.rightMargin) ?? DEFAULT_MARGIN;
  const top = useStorage((root) => root.topMargin) ?? DEFAULT_MARGIN;
  const bottom = useStorage((root) => root.bottomMargin) ?? DEFAULT_MARGIN;

  // A tab left open since before a size was added doesn't know it
  const paper = PAGE_SIZES[pageSize] ?? PAGE_SIZES.letter;
  const [width, height] =
    orientation === "portrait"
      ? [paper.width, paper.height]
      : [paper.height, paper.width];
  const [leftMargin, rightMargin] = fit(left, right, width - MIN_GAP);
  const [topMargin, bottomMargin] = fit(
    top,
    bottom,
    height - MIN_CONTENT_HEIGHT
  );

  return {
    pageSize,
    orientation,
    width,
    height,
    leftMargin,
    rightMargin,
    topMargin,
    bottomMargin,
  };
};
