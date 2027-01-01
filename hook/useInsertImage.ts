import { toast } from "sonner";
import { useParams } from "next/navigation";

import { IMAGE_TYPES } from "@/lib/image";
import { Id } from "@/convex/_generated/dataModel";
import { useEditorStore } from "@/store/useEditorStore";
import { useImageUpload } from "@/hook/useImageUpload";

/** Returns a function that lets someone pick an image file and adds it to the text */
export const useInsertImage = () => {
  const { documentId } = useParams<{ documentId: Id<"documents"> }>();
  const uploadImage = useImageUpload(documentId);

  return () => {
    const { editor } = useEditorStore.getState();
    const input = document.createElement("input");
    input.type = "file";
    input.accept = IMAGE_TYPES.join(",");
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file || !editor) return;

      toast.promise(
        uploadImage(file).then((src) => {
          // The document may have been closed during the upload
          if (!editor.isDestroyed) editor.chain().focus().setImage({ src }).run();
        }),
        {
          loading: "Uploading image…",
          success: "Image added",
          error: (error: Error) => error.message,
        }
      );
    };

    input.click();
  };
};
