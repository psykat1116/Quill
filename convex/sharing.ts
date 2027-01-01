import { ConvexError, v } from "convex/values";
import { paginationOptsValidator, UserIdentity } from "convex/server";
import { Id } from "./_generated/dataModel";
import { roleValidator } from "./schema";
import { mutation, MutationCtx, query } from "./_generated/server";
import { canManage, getEmail, getRole, requireUser } from "./access";
import { hasRole } from "../lib/roles";

const requireManager = async (
  ctx: MutationCtx,
  user: UserIdentity,
  documentId: Id<"documents">
) => {
  const document = await ctx.db.get(documentId);
  if (!document || !canManage(user, document)) {
    throw new ConvexError("Only the owner or an admin can change sharing");
  }
  return document;
};

/** Who a document is shared with. Null for people who can't change that. */
export const get = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const user = await requireUser(ctx);
    const document = await ctx.db.get(documentId);
    if (!document || !canManage(user, document)) return null;

    const people = await ctx.db
      .query("shares")
      .withIndex("by_document_id_and_email", (q) =>
        q.eq("documentId", documentId)
      )
      .collect();

    return {
      isOwner: document.ownerId === user.subject,
      isInOrganization: !!document.organizationId,
      linkRole: document.linkRole ?? null,
      people: people.map(({ _id, email, role }) => ({ _id, email, role })),
    };
  },
});

/** Shares with an email address, or changes the role it already has. */
export const invite = mutation({
  args: {
    documentId: v.id("documents"),
    email: v.string(),
    role: roleValidator,
  },
  handler: async (ctx, { documentId, role, ...args }) => {
    const user = await requireUser(ctx);
    await requireManager(ctx, user, documentId);

    const email = args.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new ConvexError("Enter a valid email address");
    }
    if (email === user.email?.trim().toLowerCase()) {
      throw new ConvexError("You already have access");
    }

    const existing = await ctx.db
      .query("shares")
      .withIndex("by_document_id_and_email", (q) =>
        q.eq("documentId", documentId).eq("email", email)
      )
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, { role });
    } else {
      await ctx.db.insert("shares", { documentId, email, role });
    }
  },
});

/** Managers can remove anyone. Other people can remove themselves. */
export const remove = mutation({
  args: { documentId: v.id("documents"), email: v.optional(v.string()) },
  handler: async (ctx, { documentId, ...args }) => {
    const user = await requireUser(ctx);
    const ownEmail = getEmail(user);
    const email = args.email ?? ownEmail;
    if (!email) return;
    if (email !== ownEmail) await requireManager(ctx, user, documentId);

    const share = await ctx.db
      .query("shares")
      .withIndex("by_document_id_and_email", (q) =>
        q.eq("documentId", documentId).eq("email", email)
      )
      .unique();
    if (share) await ctx.db.delete(share._id);
  },
});

/** What anyone who is signed in and has the link can do. Null turns it off. */
export const setLinkRole = mutation({
  args: {
    documentId: v.id("documents"),
    role: v.union(roleValidator, v.null()),
  },
  handler: async (ctx, { documentId, role }) => {
    const user = await requireUser(ctx);
    await requireManager(ctx, user, documentId);
    await ctx.db.patch(documentId, { linkRole: role ?? undefined });
  },
});

/** Documents other people shared with the user's email address, newest first. */
export const listSharedWithMe = query({
  args: {
    search: v.optional(v.string()),
    paginationOpts: paginationOptsValidator,
  },
  handler: async (ctx, { search, paginationOpts }) => {
    const user = await requireUser(ctx);
    const email = getEmail(user);
    if (!email) return { page: [], isDone: true, continueCursor: "" };

    const shares = await ctx.db
      .query("shares")
      .withIndex("by_email", (q) => q.eq("email", email))
      .order("desc")
      .paginate(paginationOpts);

    const documents = await Promise.all(
      shares.page.map(({ documentId }) => ctx.db.get(documentId))
    );
    const words = search?.trim().toLowerCase() ?? "";

    return {
      ...shares,
      page: documents
        .filter((document) => document !== null)
        .filter(({ title }) => title.toLowerCase().includes(words)),
    };
  },
});

/** Who can be mentioned in comments. Only for people who can write them. */
export const getPeople = query({
  args: { documentId: v.id("documents") },
  handler: async (ctx, { documentId }) => {
    const user = await requireUser(ctx);
    const document = await ctx.db.get(documentId);
    const role = document && (await getRole(ctx, user, document));
    if (!document || !role || !hasRole(role, "commenter")) return null;

    const shares = await ctx.db
      .query("shares")
      .withIndex("by_document_id_and_email", (q) =>
        q.eq("documentId", documentId)
      )
      .collect();

    return {
      ownerId: document.ownerId,
      // Guests don't get to see who else is in the organization
      organizationId:
        document.organizationId === user.org_id
          ? document.organizationId
          : undefined,
      emails: shares.map(({ email }) => email),
    };
  },
});
