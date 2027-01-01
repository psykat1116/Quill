export const DEFAULT_MARGIN = 56;
export const MIN_GAP = 100;

// Portrait sizes in pixels, at 96 dpi
export const PAGE_SIZES = {
  letter: { label: "US Letter (8.5 × 11 in)", width: 816, height: 1056 },
  legal: { label: "Legal (8.5 × 14 in)", width: 816, height: 1344 },
  tabloid: { label: "Tabloid (11 × 17 in)", width: 1056, height: 1632 },
  executive: { label: "Executive (7.25 × 10.5 in)", width: 696, height: 1008 },
  statement: { label: "Statement (5.5 × 8.5 in)", width: 528, height: 816 },
  folio: { label: "Folio (8.5 × 13 in)", width: 816, height: 1248 },
  a3: { label: "A3 (29.7 × 42 cm)", width: 1123, height: 1587 },
  a4: { label: "A4 (21 × 29.7 cm)", width: 794, height: 1123 },
  a5: { label: "A5 (14.8 × 21 cm)", width: 559, height: 794 },
  b4: { label: "B4 (25 × 35.3 cm)", width: 945, height: 1334 },
  b5: { label: "B5 (17.6 × 25 cm)", width: 665, height: 945 },
};
export type PageSize = keyof typeof PAGE_SIZES;

export const MARGIN_PRESETS = [
  { label: "Narrow (0.25 in)", value: 24 },
  { label: "Standard (0.6 in)", value: DEFAULT_MARGIN },
  { label: "Wide (1 in)", value: 96 },
  { label: "Extra wide (1.5 in)", value: 144 },
];
/** Height of the ruler above the page, and width of the one beside it */
export const RULER_HEIGHT = 24;
export const PAGE_GAP = 24;
export const MIN_CONTENT_HEIGHT = 200;
// Distance between two marks on the rulers
export const RULER_TICK = 816 / 82;
export const AVATAR_SIZE = 32;
