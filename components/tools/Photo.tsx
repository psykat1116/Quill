import { ImageIcon, Link2, Upload } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useInsertImage } from "@/hook/useInsertImage";
import { useEditorStore } from "@/store/useEditorStore";
import ToolbarButton from "@/components/tools/ToolbarButton";

const Photo = () => {
  const setDialog = useEditorStore((state) => state.setDialog);
  const insertImage = useInsertImage();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <ToolbarButton label="Insert image" icon={ImageIcon} />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-60">
        <DropdownMenuItem onSelect={insertImage}>
          <Upload />
          Upload from computer
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={() => setDialog("image-url")}>
          <Link2 />
          From a URL
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default Photo;
