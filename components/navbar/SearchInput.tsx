"use client";
import { useRef, useState } from "react";
import { Search, X } from "lucide-react";

import { useSearch } from "@/hook/useSearch";
import { Input } from "@/components/ui/input";

const SearchInput = () => {
  const [search, setSearch] = useSearch("search");
  const [value, setValue] = useState(search);
  const [lastSearch, setLastSearch] = useState(search);
  const inputRef = useRef<HTMLInputElement>(null);

  // Follow changes made elsewhere, such as "Clear search" or the back button
  if (search !== lastSearch) {
    setLastSearch(search);
    setValue(search);
  }

  const handleClear = () => {
    setValue("");
    setSearch("");
    inputRef.current?.focus();
  };

  const handleSubmit = (e: React.SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSearch(value.trim());
    inputRef.current?.blur();
  };

  return (
    <form role="search" onSubmit={handleSubmit} className="relative w-full">
      <button
        type="submit"
        aria-label="Search"
        className="absolute left-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
      >
        <Search className="size-4.5" />
      </button>
      <Input
        ref={inputRef}
        value={value}
        aria-label="Search documents by title"
        placeholder="Search documents"
        onChange={(e) => setValue(e.target.value)}
        className="h-11 rounded-lg border-transparent bg-slate-100 px-11 shadow-none hover:bg-slate-200/60 focus-visible:bg-white md:text-base"
      />
      {value && (
        <button
          type="button"
          aria-label="Clear search"
          onClick={handleClear}
          className="absolute right-1 top-1/2 flex size-9 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <X className="size-4.5" />
        </button>
      )}
    </form>
  );
};

export default SearchInput;
