"use client";
import { toast } from "sonner";
import {
  LiveblocksProvider,
  RoomProvider,
  ClientSideSuspense,
} from "@liveblocks/react/suspense";
import { useParams } from "next/navigation";
import { Id } from "@/convex/_generated/dataModel";
import { ReactNode, useRef } from "react";

import { User } from "@/types";
import { getDocs } from "@/actions/getDocs";
import { DEFAULT_MARGIN } from "@/constant";
import { getPeople, getUsers } from "@/actions/getUsers";
import { loadPageSetup } from "@/lib/page-setup-copy";
import DocumentSkeleton from "@/components/skeletons/DocumentSkeleton";

interface RoomProps {
  children: ReactNode;
}

const Room = ({ children }: RoomProps) => {
  const { documentId } = useParams<{ documentId: Id<"documents"> }>();
  // Asked for once, when someone first types @ in a comment
  const people = useRef<Promise<User[]> | null>(null);

  const loadPeople = () => {
    people.current ??= getPeople(documentId).catch(() => {
      toast.error("Couldn't load people to mention.");
      people.current = null;
      return [];
    });
    return people.current;
  };

  return (
    <LiveblocksProvider
      throttle={16}
      authEndpoint={async () => {
        const endpoint = "/api/liveblocks-auth";
        const room = documentId;

        const response = await fetch(endpoint, {
          method: "POST",
          body: JSON.stringify({ room }),
        });

        return await response.json();
      }}
      resolveUsers={({ userIds }) => getUsers(documentId, userIds)}
      resolveMentionSuggestions={async ({ text }) => {
        const users = await loadPeople();
        return users
          .filter(({ name }) => name.toLowerCase().includes(text.toLowerCase()))
          .map(({ id }) => id);
      }}
      resolveRoomsInfo={async ({ roomIds }) => {
        const documents = await getDocs(roomIds as Id<"documents">[]);
        return documents.map((doc) => ({
          id: doc.id,
          name: doc.name,
        }));
      }}
    >
      <RoomProvider
        id={documentId}
        initialStorage={{
          leftMargin: DEFAULT_MARGIN,
          rightMargin: DEFAULT_MARGIN,
          topMargin: DEFAULT_MARGIN,
          bottomMargin: DEFAULT_MARGIN,
          // Only set when this document was just made as a copy
          ...loadPageSetup(documentId),
        }}
      >
        <ClientSideSuspense
          fallback={<DocumentSkeleton />}
        >
          {children}
        </ClientSideSuspense>
      </RoomProvider>
    </LiveblocksProvider>
  );
};

export default Room;
