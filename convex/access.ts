import { ConvexError } from "convex/values";
import { UserIdentity } from "convex/server";
import { Doc, Id } from "./_generated/dataModel";
import { MutationCtx, QueryCtx } from "./_generated/server";
import { hasRole, Role } from "../lib/roles";

type Ctx = QueryCtx | MutationCtx;

export const requireUser = async (ctx: Ctx) => {
  const user = await ctx.auth.getUserIdentity();
  if (!user) {
    throw new ConvexError("User not authenticated");
  }
  return user;
};

/** The user's email address, unless Clerk says it isn't verified */
export const getEmail = (user: UserIdentity) =>
  user.email && user.emailVerified !== false
    ? user.email.trim().toLowerCase()
    : undefined;

const belongsToActiveOrg = (user: UserIdentity, document: Doc<"documents">) =>
  !!document.organizationId && document.organizationId === user.org_id;

/** Owners and admins of the document's organization can rename, share and delete it. */
export const canManage = (user: UserIdentity, document: Doc<"documents">) =>
  document.ownerId === user.subject ||
  (user.org_role === "admin" && belongsToActiveOrg(user, document));

/** What the user can do with the text, or null if they can't open the document. */
export const getRole = async (
  ctx: Ctx,
  user: UserIdentity,
  document: Doc<"documents">
): Promise<Role | null> => {
  if (document.ownerId === user.subject || belongsToActiveOrg(user, document)) {
    return "editor";
  }

  const email = getEmail(user);
  const share = email
    ? await ctx.db
        .query("shares")
        .withIndex("by_document_id_and_email", (q) =>
          q.eq("documentId", document._id).eq("email", email)
        )
        .unique()
    : null;

  // Someone invited by name can also have the link, so the higher role counts
  const personal = share?.role ?? null;
  const link = document.linkRole ?? null;
  if (!personal || !link) return personal ?? link;
  return hasRole(personal, link) ? personal : link;
};

/** Returns the document if the user has at least this role. */
export const requireRole = async (
  ctx: Ctx,
  user: UserIdentity,
  documentId: Id<"documents">,
  needed: Role
) => {
  const document = await ctx.db.get(documentId);
  const role = document && (await getRole(ctx, user, document));
  // Same error for both cases, so IDs can't be probed
  if (!document || !role) {
    throw new ConvexError("Document not found");
  }
  if (!hasRole(role, needed)) {
    throw new ConvexError("You don't have permission to do this");
  }
  return { document, role };
};
