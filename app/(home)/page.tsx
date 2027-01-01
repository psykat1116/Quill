"use client";
import { api } from "@/convex/_generated/api";
import { useOrganization } from "@clerk/nextjs";
import { usePaginatedQuery } from "convex/react";
import { parseAsStringLiteral, useQueryState } from "nuqs";

import { useSearch } from "@/hook/useSearch";
import DocTable from "@/components/home/DocTable";
import HomeNavbar from "@/components/navbar/HomeNavbar";
import TemplateGallery from "@/components/home/TemplateGallery";

const views = ["mine", "shared"] as const;

const Home = () => {
  const { isLoaded, organization } = useOrganization();
  const [search, setSearch] = useSearch("search");
  const [view, setView] = useQueryState(
    "view",
    parseAsStringLiteral(views).withDefault("mine")
  );
  const mine = usePaginatedQuery(
    api.documents.get,
    view === "mine" ? { search } : "skip",
    { initialNumItems: 10 }
  );
  const shared = usePaginatedQuery(
    api.sharing.listSharedWithMe,
    view === "shared" ? { search } : "skip",
    { initialNumItems: 10 }
  );
  const { results, status, loadMore } = view === "mine" ? mine : shared;

  return (
    <div className="min-h-dvh bg-white">
      <HomeNavbar />
      <main>
        {!search && <TemplateGallery />}
        <DocTable
          heading={
            !isLoaded
              ? undefined
              : organization
                ? `${organization.name} documents`
                : "My documents"
          }
          view={view}
          onViewChange={setView}
          search={search}
          documents={results}
          loadMore={loadMore}
          status={status}
          onClearSearch={() => setSearch("")}
        />
      </main>
    </div>
  );
};

export default Home;
