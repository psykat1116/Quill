import { ConvexError, v } from "convex/values";
import { requireRole, requireUser } from "./access";
import { Id } from "./_generated/dataModel";
import { mutation, MutationCtx } from "./_generated/server";
import { IMAGE_TYPES, MAX_IMAGE_SIZE } from "../lib/image";

const requireEditor = async (ctx: MutationCtx, documentId: Id<"documents">) => {
  const user = await requireUser(ctx);
  await requireRole(ctx, user, documentId, "editor");
  return user;
};

/** Step 1: get a short-lived address to send the file to. */
export const generateUploadUrl = mutation({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    await requireEditor(ctx, documentId);
    return await ctx.storage.generateUploadUrl();
  },
});

/**
 * Step 2: attach the uploaded file to the document and return its address.
 * Returns null, and deletes the file, if it isn't an image we accept.
 */
export const save = mutation({
  args: { documentId: v.id("documents"), storageId: v.id("_storage") },
  handler: async (ctx, { documentId, storageId }) => {
    const user = await requireEditor(ctx, documentId);

    // Without this, a file could be attached to a second document and then
    // lost to the first one when the second is deleted
    const existing = await ctx.db
      .query("images")
      .withIndex("by_storage_id", (q) => q.eq("storageId", storageId))
      .first();
    if (existing) {
      throw new ConvexError("Image already saved");
    }

    const file = await ctx.db.system.get(storageId);
    if (!file) {
      throw new ConvexError("Image not found");
    }

    if (
      !IMAGE_TYPES.includes(file.contentType ?? "") ||
      file.size > MAX_IMAGE_SIZE
    ) {
      // Return instead of throwing, because an error would undo the delete
      await ctx.storage.delete(storageId);
      return null;
    }

    await ctx.db.insert("images", {
      documentId,
      storageId,
      uploadedBy: user.subject,
    });

    return await ctx.storage.getUrl(storageId);
  },
});
