import { useOthers, useSelf } from "@liveblocks/react/suspense";

import Avatar from "@/components/navbar/Avatar";

const MAX_OTHERS = 4;

const AvatarStack = () => {
  const users = useOthers();
  const currentUser = useSelf();
  const hiddenCount = users.length - MAX_OTHERS;

  if (users.length === 0) {
    return null;
  }

  return (
    <div className="flex items-center">
      {currentUser && <Avatar src={currentUser.info.avatar} name="You" />}
      {users.slice(0, MAX_OTHERS).map(({ connectionId, info }) => (
        <Avatar key={connectionId} src={info.avatar} name={info.name} />
      ))}
      {hiddenCount > 0 && (
        <span className="ml-1.5 text-xs font-medium text-muted-foreground">
          +{hiddenCount}
        </span>
      )}
    </div>
  );
};

export default AvatarStack;
