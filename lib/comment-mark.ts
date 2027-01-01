import * as Y from "yjs";
import * as buffer from "lib0/buffer";
import { digest } from "lib0/hash/sha256";

/** Start and end of a piece of text, as Yjs relative positions in base64 */
export type TextRange = [start: string, end: string];

const MARK = "liveblocksCommentMark";

/** y-prosemirror adds this to names of marks that can overlap, like comments */
const getHash = (value: object) => {
  const bytes = digest(buffer.encodeAny(value));
  for (let i = 6; i < bytes.length; i++) bytes[i % 6] ^= bytes[i];
  return buffer.toBase64(bytes.slice(0, 6));
};

const isInside = (text: Y.XmlText, root: Y.XmlFragment) => {
  let item = text._item;
  while (item) {
    const parent = item.parent;
    if (parent === root) return true;
    item = parent instanceof Y.AbstractType ? parent._item : null;
  }
  return false;
};

/**
 * Highlights the text a comment is about. Returns the change to send to the
 * room, or null if none of the text exists any more.
 */
export const addCommentMark = (
  current: Uint8Array,
  threadId: string,
  ranges: TextRange[]
) => {
  const doc = new Y.Doc();
  const root = doc.getXmlFragment("default");
  Y.applyUpdate(doc, current);
  const before = Y.encodeStateVector(doc);

  const attrs = { orphan: false, threadId };
  const name = `${MARK}--${getHash({ type: MARK, attrs })}`;
  let isChanged = false;

  doc.transact(() => {
    for (const range of ranges) {
      const [start, end] = range.map((position) =>
        Y.createAbsolutePositionFromRelativePosition(
          Y.decodeRelativePosition(buffer.fromBase64(position)),
          doc
        )
      );
      if (!start || !end || start.type !== end.type) continue;
      const text = start.type;
      if (!(text instanceof Y.XmlText) || !isInside(text, root)) continue;
      if (end.index <= start.index) continue;

      text.format(start.index, end.index - start.index, { [name]: attrs });
      isChanged = true;
    }
  });

  return isChanged ? Y.encodeStateAsUpdate(doc, before) : null;
};
