import { Bell } from "lucide-react";
import { useInboxNotifications } from "@liveblocks/react/suspense";
import { InboxNotification, InboxNotificationList } from "@liveblocks/react-ui";

import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";

const InboxMenu = () => {
  const { inboxNotifications } = useInboxNotifications();
  const count = inboxNotifications.length;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          size="icon"
          variant="ghost"
          className="relative"
          aria-label={count > 0 ? `Notifications, ${count}` : "Notifications"}
        >
          <Bell className="size-5" />
          {count > 0 && (
            <span className="absolute right-0 top-0 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-medium leading-none text-white">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-96 max-w-[calc(100vw-2rem)]">
        <p className="px-2 py-1.5 text-sm font-medium">Notifications</p>
        {count > 0 ? (
          <InboxNotificationList>
            {inboxNotifications.map((notification) => (
              <InboxNotification
                key={notification.id}
                inboxNotification={notification}
              />
            ))}
          </InboxNotificationList>
        ) : (
          <p className="px-2 pb-6 pt-4 text-center text-sm text-muted-foreground">
            Mentions and replies will show up here.
          </p>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default InboxMenu;
