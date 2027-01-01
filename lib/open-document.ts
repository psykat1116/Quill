import { fetchQuery } from "convex/nextjs";
import { ConvexError } from "convex/values";
import { auth } from "@clerk/nextjs/server";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

/** The document with the signed-in user's role, or null if they can't open it */
export const openDocument = async (id: string) => {
  const { getToken } = await auth();
  const token = await getToken({ template: "convex" });
  if (!token) return null;

  try {
    return await fetchQuery(
      api.documents.getById,
      { id: id as Id<"documents"> },
      { token }
    );
  } catch (error) {
    if (error instanceof ConvexError) return null;
    throw error;
  }
};
