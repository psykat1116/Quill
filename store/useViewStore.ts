import { create } from "zustand";
import { persist } from "zustand/middleware";

export const ZOOM_LEVELS = [0.5, 0.75, 0.9, 1, 1.25, 1.5, 2];

interface ViewSettings {
  zoom: number;
  showRuler: boolean;
  showOutline: boolean;
  showComments: boolean;
  showWordCount: boolean;
  spellCheck: boolean;
}

type ViewToggle = Exclude<keyof ViewSettings, "zoom">;

interface ViewStore extends ViewSettings {
  setZoom: (zoom: number) => void;
  toggle: (setting: ViewToggle) => void;
}

/** How one person likes to see documents. Kept in their browser, not shared. */
export const useViewStore = create<ViewStore>()(
  persist(
    (set, get) => ({
      zoom: 1,
      showRuler: true,
      showOutline: false,
      showComments: true,
      showWordCount: true,
      spellCheck: true,
      setZoom: (zoom) => {
        // Keep the same part of the document in view
        const top = (window.scrollY * zoom) / get().zoom;
        set({ zoom });
        requestAnimationFrame(() => window.scrollTo({ top }));
      },
      toggle: (setting) => set((state) => ({ [setting]: !state[setting] })),
    }),
    { name: "quill-view" }
  )
);
