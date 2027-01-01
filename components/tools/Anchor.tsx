import { Link2 } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarButton from "@/components/tools/ToolbarButton";

const Anchor = () => {
  const { editor, setDialog } = useEditorStore();

  return (
    <ToolbarButton
      label="Insert link"
      icon={Link2}
      isActive={editor?.isActive("link") ?? false}
      onClick={() => setDialog("link")}
    />
  );
};

export default Anchor;
