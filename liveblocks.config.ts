// Define Liveblocks types for your application
// https://liveblocks.io/docs/api-reference/liveblocks-react#Typing-your-data
declare global {
  interface Liveblocks {
    // Each user's Presence, for useMyPresence, useOthers, etc.
    // Example, real-time cursor coordinates
    // cursor: { x: number; y: number };
    Presence: Record<string, never>;

    // The Storage tree for the room, for useMutation, useStorage, etc.
    Storage: {
      leftMargin: number;
      rightMargin: number;
      topMargin?: number;
      bottomMargin?: number;
      pageSize?: import("./constant").PageSize;
      orientation?: "portrait" | "landscape";
    };

    // Custom user info set when authenticating with a secret key
    UserMeta: {
      id: string;
      info: {
        // Example properties, for useSelf, useUser, useOthers, etc.
        name: string;
        avatar: string;
        color: string;
      };
    };

    // Custom events, for useBroadcastEvent, useEventListener
    RoomEvent: Record<string, never>;
    // Example has two events, using a union
    // | { type: "PLAY" }
    // | { type: "REACTION"; emoji: "🔥" };

    // Custom metadata set on threads, for useThreads, useCreateThread, etc.
    // Example, attaching coordinates to a thread
    // x: number;
    // y: number;
    ThreadMetadata: Record<string, never>;

    // Custom room info set with resolveRoomsInfo, for useRoomInfo
    RoomInfo: {
      name: string;
    };
  }
}

export {};
