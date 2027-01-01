import { type usePageSetup } from "@/hook/usePageSetup";

type PageSetup = Pick<
  ReturnType<typeof usePageSetup>,
  | "pageSize"
  | "orientation"
  | "leftMargin"
  | "rightMargin"
  | "topMargin"
  | "bottomMargin"
>;

const getKey = (documentId: string) => `quill-page-setup-${documentId}`;

/**
 * Page setup lives in the Liveblocks room, which a copied document doesn't have
 * until it is opened. Keep it in this tab until then.
 */
export const savePageSetup = (documentId: string, setup: PageSetup) => {
  const { pageSize, orientation, leftMargin, rightMargin, topMargin, bottomMargin } =
    setup;
  sessionStorage.setItem(
    getKey(documentId),
    JSON.stringify({
      pageSize,
      orientation,
      leftMargin,
      rightMargin,
      topMargin,
      bottomMargin,
    })
  );
};

export const loadPageSetup = (documentId: string): Partial<PageSetup> => {
  if (typeof window === "undefined") return {};
  return JSON.parse(sessionStorage.getItem(getKey(documentId)) ?? "{}");
};
