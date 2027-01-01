import { useState } from "react";
import { Minus, Plus } from "lucide-react";

import { useEditorStore } from "@/store/useEditorStore";
import ToolbarButton from "@/components/tools/ToolbarButton";

const MIN_SIZE = 1;
const MAX_SIZE = 400;

const FontSize = () => {
  const { editor } = useEditorStore();
  const current = parseInt(editor?.getAttributes("textStyle").fontSize) || 16;
  // Only set while someone is typing a size
  const [draft, setDraft] = useState<string | null>(null);

  const apply = (size: number) => {
    if (size < MIN_SIZE || size > MAX_SIZE) return;
    editor?.chain().focus().setFontSize(`${size}px`).run();
  };

  const applyDraft = () => {
    const size = parseInt(draft ?? "");
    if (size && size !== current) apply(size);
    setDraft(null);
  };

  return (
    <div className="flex shrink-0 items-center">
      <ToolbarButton
        label="Decrease font size"
        icon={Minus}
        onClick={() => apply(current - 1)}
      />
      <input
        type="text"
        inputMode="numeric"
        title="Font size"
        aria-label="Font size"
        value={draft ?? current}
        onFocus={(e) => e.target.select()}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={applyDraft}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            applyDraft();
            editor?.commands.focus();
          }
        }}
        className="h-7 w-10 rounded-md border border-input bg-white text-center text-sm outline-none focus:border-primary focus:ring-1 focus:ring-primary"
      />
      <ToolbarButton
        label="Increase font size"
        icon={Plus}
        onClick={() => apply(current + 1)}
      />
    </div>
  );
};

export default FontSize;
