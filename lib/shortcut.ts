const isMac = () =>
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/.test(navigator.platform);

/** Writes keys the way the person's computer does: "Shift+S" is ⇧⌘S or Ctrl+Shift+S */
export const shortcut = (keys: string) =>
  isMac()
    ? keys.replace("Alt+", "⌥").replace("Shift+", "⇧").replace(/([^⌥⇧]+)$/, "⌘$1")
    : `Ctrl+${keys}`;
