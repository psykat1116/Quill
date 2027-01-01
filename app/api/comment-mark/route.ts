import { auth } from "@clerk/nextjs/server";
import { Liveblocks, LiveblocksError } from "@liveblocks/node";

import { hasRole } from "@/lib/roles";
import { openDocument } from "@/lib/open-document";
import { addCommentMark, TextRange } from "@/lib/comment-mark";

const MAX_RANGES = 2000;

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCK_SECRET_KEY!,
});

const isRanges = (value: unknown): value is TextRange[] =>
  Array.isArray(value) &&
  value.length > 0 &&
  value.length <= MAX_RANGES &&
  value.every(
    (range) =>
      Array.isArray(range) &&
      range.length === 2 &&
      range.every((position) => typeof position === "string")
  );

/** The browser shows a new thread before Liveblocks has saved it, so wait a little */
const getAuthor = async (roomId: string, threadId: string) => {
  for (let attempt = 0; attempt < 6; attempt++) {
    try {
      const thread = await liveblocks.getThread({ roomId, threadId });
      return thread.comments[0]?.userId;
    } catch (error) {
      if (!(error instanceof LiveblocksError) || error.status !== 404) {
        throw error;
      }
      await new Promise((resolve) => setTimeout(resolve, 500));
    }
  }
};

/**
 * Highlights the text of a new comment for people who can comment but not edit.
 * The highlight is part of the document, which Liveblocks doesn't let them change.
 */
export async function POST(req: Request) {
  const { userId } = await auth();
  if (!userId) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { room, threadId, ranges } = await req.json();
  if (
    typeof room !== "string" ||
    typeof threadId !== "string" ||
    !isRanges(ranges)
  ) {
    return new Response("Invalid request", { status: 400 });
  }

  const document = await openDocument(room);
  if (!document || !hasRole(document.role, "commenter")) {
    return new Response("Document not found", { status: 404 });
  }
  if ((await getAuthor(room, threadId)) !== userId) {
    return new Response("Comment not found", { status: 404 });
  }

  let update: Uint8Array | null;
  try {
    const current = await liveblocks.getYjsDocumentAsBinaryUpdate(room);
    update = addCommentMark(new Uint8Array(current), threadId, ranges);
  } catch (error) {
    console.error(error);
    return new Response("Couldn't add the comment", { status: 500 });
  }
  if (!update) {
    return new Response("The text no longer exists", { status: 409 });
  }

  await liveblocks.sendYjsBinaryUpdate(room, update);
  return new Response(null, { status: 204 });
}
