import { ConvexError, v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { paginationOptsValidator } from "convex/server";
import { canManage, getRole, requireRole, requireUser } from "./access";

export const create = mutation({
  args: {
    title: v.optional(v.string()),
    initialContent: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const orgId = (user.org_id as string) || undefined;

    const documentId = await ctx.db.insert("documents", {
      title: args.title || "Untitled",
      ownerId: user.subject,
      initialContent: args.initialContent,
      organizationId: orgId,
    });

    return documentId;
  },
});

export const get = query({
  args: {
    search: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { search, paginationOpts }) => {
    const user = await requireUser(ctx);

    const orgId = (user.org_id as string) || undefined;

    if (search && orgId) {
      return await ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", search).eq("organizationId", orgId)
        )
        .paginate(paginationOpts);
    }

    if (search) {
      return await ctx.db
        .query("documents")
        .withSearchIndex("search_title", (q) =>
          q.search("title", search).eq("ownerId", user.subject)
        )
        .paginate(paginationOpts);
    }

    if (orgId) {
      return await ctx.db
        .query("documents")
        .withIndex("by_organization_id", (q) => q.eq("organizationId", orgId))
        .paginate(paginationOpts);
    }

    return await ctx.db
      .query("documents")
      .withIndex("by_owner_id", (q) => q.eq("ownerId", user.subject))
      .paginate(paginationOpts);
  },
});

export const removeById = mutation({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new ConvexError("Document not found");
    }

    if (!canManage(user, document)) {
      throw new ConvexError("Unauthorized to delete this document");
    }

    const images = await ctx.db
      .query("images")
      .withIndex("by_document_id", (q) => q.eq("documentId", args.id))
      .collect();
    for (const image of images) {
      await ctx.storage.delete(image.storageId);
      await ctx.db.delete(image._id);
    }

    const shares = await ctx.db
      .query("shares")
      .withIndex("by_document_id_and_email", (q) => q.eq("documentId", args.id))
      .collect();
    for (const share of shares) {
      await ctx.db.delete(share._id);
    }

    await ctx.db.delete(args.id);

    return args.id;
  },
});

export const updateById = mutation({
  args: { id: v.id("documents"), title: v.string() },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const document = await ctx.db.get(args.id);
    if (!document) {
      throw new ConvexError("Document not found");
    }

    if (!canManage(user, document)) {
      throw new ConvexError("Unauthorized to update this document");
    }

    await ctx.db.patch(args.id, {
      title: args.title,
    });

    return args.id;
  },
});

export const getById = query({
  args: { id: v.id("documents") },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const { document, role } = await requireRole(
      ctx,
      user,
      args.id,
      "viewer"
    );

    return { ...document, role, canManage: canManage(user, document) };
  },
});

export const getByIds = query({
  args: { ids: v.array(v.id("documents")) },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);

    const documents = [];

    for (const id of args.ids) {
      const document = await ctx.db.get(id);
      if (document && (await getRole(ctx, user, document))) {
        documents.push({
          id: document._id,
          name: document.title,
        });
      } else {
        documents.push({
          id,
          name: "[Removed]",
        });
      }
    }

    return documents;
  },
});
