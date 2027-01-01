"use server";
import { auth } from "@clerk/nextjs/server";
import { fetchQuery } from "convex/nextjs";

import { api } from "@/convex/_generated/api";
import { Id } from "@/convex/_generated/dataModel";

export async function getDocs(ids: Id<"documents">[]) {
  const { getToken } = await auth();
  const token = (await getToken({ template: "convex" })) || undefined;

  return await fetchQuery(api.documents.getByIds, { ids }, { token });
}
