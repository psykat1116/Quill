import Link from "next/link";
import Image from "next/image";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";

import SearchInput from "@/components/navbar/SearchInput";

const HomeNavbar = () => {
  return (
    <header className="sticky top-0 z-10 border-b bg-white">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-2.5 sm:px-6 md:flex-nowrap">
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 rounded-md outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 lg:w-60"
        >
          <Image src="/logo.svg" alt="" width={32} height={32} />
          <span className="text-xl font-semibold">Quill</span>
        </Link>
        <div className="order-last w-full md:order-none md:max-w-2xl md:flex-1">
          <SearchInput />
        </div>
        <div className="flex shrink-0 items-center justify-end gap-3 lg:w-60">
          <OrganizationSwitcher
            afterCreateOrganizationUrl="/"
            afterLeaveOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
            afterSelectPersonalUrl="/"
          />
          <UserButton />
        </div>
      </div>
    </header>
  );
};

export default HomeNavbar;
