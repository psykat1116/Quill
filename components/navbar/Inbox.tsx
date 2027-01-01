"use client";
import { Bell } from "lucide-react";
import { ClientSideSuspense } from "@liveblocks/react";

import { Button } from "@/components/ui/button";
import InboxMenu from "@/components/navbar/InboxMenu";

const Inbox = () => {
  return (
    <ClientSideSuspense
      fallback={
        <Button disabled variant="ghost" size="icon" aria-label="Notifications">
          <Bell className="size-5" />
        </Button>
      }
    >
      <InboxMenu />
    </ClientSideSuspense>
  );
};

export default Inbox;
