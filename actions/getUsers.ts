"use server";
import { fetchQuery } from "convex/nextjs";
import { auth, clerkClient, User as ClerkUser } from "@clerk/nextjs/server";

import { User } from "@/types";
import { nameToColor } from "@/lib/color";
import { getDisplayName } from "@/lib/display-name";
import { api } from "@/convex/_generated/api";
import { openDocument } from "@/lib/open-document";
import { Id } from "@/convex/_generated/dataModel";

// The most Clerk returns, or accepts as a filter, in one request
const LIMIT = 100;

const toUser = (user: ClerkUser): User => {
  const name = getDisplayName(user);
  return {
    id: user.id,
    name,
    avatar: user.imageUrl,
    color: nameToColor(name),
  };
};

/** People who can be mentioned in a document's comments */
export async function getPeople(documentId: Id<"documents">): Promise<User[]> {
  const { getToken } = await auth();
  const token = await getToken({ template: "convex" });
  if (!token) return [];

  const people = await fetchQuery(
    api.sharing.getPeople,
    { documentId },
    { token }
  );
  if (!people) return [];

  const { users } = await clerkClient();
  const { ownerId, organizationId, emails } = people;
  // Clerk combines filters with "and", so each group needs its own request.
  // An empty filter would return every user, so leave those out.
  const lists = await Promise.all([
    users.getUserList({ userId: [ownerId] }),
    ...(organizationId
      ? [users.getUserList({ organizationId: [organizationId], limit: LIMIT })]
      : []),
    ...Array.from({ length: Math.ceil(emails.length / LIMIT) }, (_, i) =>
      users.getUserList({
        emailAddress: emails.slice(i * LIMIT, (i + 1) * LIMIT),
        limit: LIMIT,
      })
    ),
  ]);

  const unique = new Map(
    lists.flatMap(({ data }) => data).map((user) => [user.id, toUser(user)])
  );
  return [...unique.values()];
}

/** Names and pictures of the people who wrote comments, in the order asked for */
export async function getUsers(documentId: string, userIds: string[]) {
  const document = await openDocument(documentId);
  const ids = userIds.slice(0, LIMIT);
  if (!document || ids.length === 0) return userIds.map(() => undefined);

  const { users } = await clerkClient();
  const { data } = await users.getUserList({ userId: ids, limit: LIMIT });
  const found = new Map(data.map((user) => [user.id, toUser(user)]));
  return userIds.map((id) => found.get(id));
}
