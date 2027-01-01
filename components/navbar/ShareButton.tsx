import { UserPlus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { useAccess } from "@/hook/useAccess";
import { useEditorStore } from "@/store/useEditorStore";

const ShareButton = () => {
  const { canManage } = useAccess();
  const setDialog = useEditorStore((state) => state.setDialog);
  if (!canManage) return null;

  return (
    <Button aria-label="Share" onClick={() => setDialog("share")}>
      <UserPlus />
      <span className="max-sm:hidden">Share</span>
    </Button>
  );
};

export default ShareButton;
