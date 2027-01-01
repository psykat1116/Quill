import { v } from "convex/values";
import { defineSchema, defineTable } from "convex/server";

export const roleValidator = v.union(
  v.literal("viewer"),
  v.literal("commenter"),
  v.literal("editor")
);

export default defineSchema({
  documents: defineTable({
    title: v.string(),
    initialContent: v.optional(v.string()),
    ownerId: v.string(),
    roomId: v.optional(v.string()),
    organizationId: v.optional(v.string()),
    linkRole: v.optional(roleValidator),
  })
    .index("by_owner_id", ["ownerId"])
    .index("by_organization_id", ["organizationId"])
    .searchIndex("search_title", {
      searchField: "title",
      filterFields: ["ownerId", "organizationId"],
    }),
  shares: defineTable({
    documentId: v.id("documents"),
    email: v.string(),
    role: roleValidator,
  })
    .index("by_document_id_and_email", ["documentId", "email"])
    .index("by_email", ["email"]),
  images: defineTable({
    documentId: v.id("documents"),
    storageId: v.id("_storage"),
    uploadedBy: v.string(),
  })
    .index("by_document_id", ["documentId"])
    .index("by_storage_id", ["storageId"]),
});
