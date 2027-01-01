import { toast } from "sonner";
import { Editor } from "@tiptap/react";
import { toBase64 } from "lib0/buffer";
import { encodeRelativePosition } from "yjs";
import { useCreateThread, useDeleteThread, useRoom } from "@liveblocks/react";
import {
  absolutePositionToRelativePosition,
  ySyncPluginKey,
} from "y-prosemirror";

import { type TextRange } from "@/lib/comment-mark";

/** The selected text, in positions that stay correct while others type */
const getSelectedRanges = ({ state }: Editor): TextRange[] => {
  const sync = ySyncPluginKey.getState(state);
  const { from, to } = state.selection;
  const toPosition = (pos: number) =>
    toBase64(
      encodeRelativePosition(
        absolutePositionToRelativePosition(pos, sync.type, sync.binding.mapping)
      )
    );

  const ranges: TextRange[] = [];
  state.doc.nodesBetween(from, to, (node, pos) => {
    if (!node.isText) return;
    ranges.push([
      toPosition(Math.max(from, pos)),
      toPosition(Math.min(to, pos + node.nodeSize)),
    ]);
  });
  return ranges;
};

/**
 * Adds a comment for someone who can't edit. Liveblocks saves the comment, and
 * our server highlights the text it is about.
 */
export const useGuestComment = (editor: Editor | null) => {
  const room = useRoom();
  const createThread = useCreateThread();
  const deleteThread = useDeleteThread();

  return async (comment: Parameters<typeof createThread>[0]) => {
    if (!editor) return;
    const ranges = getSelectedRanges(editor);
    const thread = createThread({
      body: comment.body,
      attachments: comment.attachments,
      metadata: {},
    });
    // Moving the cursor closes the comment box
    editor.commands.setTextSelection(editor.state.selection.to);

    const response = await fetch("/api/comment-mark", {
      method: "POST",
      body: JSON.stringify({ room: room.id, threadId: thread.id, ranges }),
    }).catch(() => null);
    if (!response?.ok) {
      // Without a highlight, nobody would be able to find the comment
      deleteThread(thread.id);
      toast.error("Couldn't add the comment. Please try again.");
    }
  };
};
