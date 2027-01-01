export type Template = {
  id: string;
  label: string;
  /** The gallery section. The blank document isn't in the gallery. */
  category?: string;
  initialContent: string;
};

export type User = {
  id: string;
  name: string;
  avatar: string;
  color: string;
};
