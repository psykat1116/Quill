import { useMutation } from "convex/react";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "@/lib/image";

/** Returns a function that stores an image and resolves to its address. */
export const useImageUpload = (documentId: Id<"documents">) => {
  const generateUploadUrl = useMutation(api.images.generateUploadUrl);
  const save = useMutation(api.images.save);

  return async (file: File) => {
    if (!IMAGE_TYPES.includes(file.type)) {
      throw new Error("Choose a PNG, JPEG, GIF or WebP image.");
    }
    if (file.size > MAX_IMAGE_SIZE) {
      throw new Error("Choose an image smaller than 10 MB.");
    }

    let url: string | null = null;
    try {
      const response = await fetch(await generateUploadUrl({ documentId }), {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (response.ok) {
        const { storageId } = await response.json();
        url = await save({ documentId, storageId });
      }
    } catch (error) {
      console.error(error);
    }

    if (!url) {
      throw new Error("Couldn't upload the image. Please try again.");
    }
    return url;
  };
};
