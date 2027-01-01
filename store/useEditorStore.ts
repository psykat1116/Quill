import { create } from "zustand";
import { type Editor } from "@tiptap/react";

/** Dialogs that menus, buttons and shortcuts can all open */
export type EditorDialog =
  | "link"
  | "image-url"
  | "page-setup"
  | "word-count"
  | "shortcuts"
  | "share"
  | "rename"
  | "remove";

interface EditorStore {
  editor: Editor | null;
  setEditor: (editor: Editor | null) => void;
  pageCount: number;
  setPageCount: (pageCount: number) => void;
  isFindOpen: boolean;
  setIsFindOpen: (isFindOpen: boolean) => void;
  dialog: EditorDialog | null;
  setDialog: (dialog: EditorDialog | null) => void;
}

export const useEditorStore = create<EditorStore>((set) => ({
  editor: null,
  setEditor: (editor) => set({ editor }),
  pageCount: 1,
  setPageCount: (pageCount) => set({ pageCount }),
  isFindOpen: false,
  setIsFindOpen: (isFindOpen) => set({ isFindOpen }),
  dialog: null,
  setDialog: (dialog) => set({ dialog }),
}));
