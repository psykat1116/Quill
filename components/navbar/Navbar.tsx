import Link from "next/link";
import Image from "next/image";
import { OrganizationSwitcher, UserButton } from "@clerk/nextjs";

import Menu from "@/components/navbar/Menu";
import Inbox from "@/components/navbar/Inbox";
import Avatars from "@/components/navbar/Avatars";
import ShareButton from "@/components/navbar/ShareButton";
import { Doc } from "@/convex/_generated/dataModel";
import DocInput from "@/components/navbar/DocInput";

interface NavbarProps {
  data: Doc<"documents">;
}

const Navbar = ({ data }: NavbarProps) => {
  return (
    <div className="flex items-center justify-between gap-4">
      <div className="flex min-w-0 items-center gap-2">
        <Link
          href="/"
          aria-label="Back to documents"
          className="shrink-0 rounded-md p-1 outline-none hover:bg-slate-100 focus-visible:ring-[3px] focus-visible:ring-ring/50"
        >
          <Image src="/logo.svg" alt="" width={36} height={36} />
        </Link>
        <div className="flex min-w-0 flex-col">
          <DocInput title={data.title} id={data._id} />
          <Menu document={data} />
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="hidden sm:block">
          <Avatars />
        </div>
        <Inbox />
        <ShareButton />
        <div className="hidden lg:block">
          <OrganizationSwitcher
            afterCreateOrganizationUrl="/"
            afterLeaveOrganizationUrl="/"
            afterSelectOrganizationUrl="/"
            afterSelectPersonalUrl="/"
          />
        </div>
        <UserButton />
      </div>
    </div>
  );
};

export default Navbar;
