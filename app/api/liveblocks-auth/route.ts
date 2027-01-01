import { Liveblocks } from "@liveblocks/node";
import { currentUser } from "@clerk/nextjs/server";

import { Role } from "@/lib/roles";
import { nameToColor } from "@/lib/color";
import { getDisplayName } from "@/lib/display-name";
import { openDocument } from "@/lib/open-document";

const liveblocks = new Liveblocks({
  secret: process.env.LIVEBLOCK_SECRET_KEY!,
});

type Permissions = Parameters<
  ReturnType<typeof liveblocks.prepareSession>["allow"]
>[1];

// Presence lets everyone see who else has the document open
const permissions: Record<Role, Permissions> = {
  viewer: ["*:read", "room:presence:write"],
  commenter: ["*:read", "room:presence:write", "comments:write"],
  editor: ["*:write"],
};

export async function POST(req: Request) {
  const user = await currentUser();
  if (!user) {
    return new Response("Unauthorized", { status: 401 });
  }

  const { room } = await req.json();
  const document = typeof room === "string" ? await openDocument(room) : null;
  if (!document) {
    return new Response("Document not found", { status: 404 });
  }

  const name = getDisplayName(user);
  const session = liveblocks.prepareSession(user.id, {
    userInfo: { name, avatar: user.imageUrl, color: nameToColor(name) },
  });

  session.allow(room, permissions[document.role]);
  const { body, status } = await session.authorize();

  return new Response(body, { status });
}
