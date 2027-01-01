import Image from "next/image";

import { AVATAR_SIZE } from "@/constant";

interface AvatarProps {
  src: string;
  name: string;
}

const Avatar = ({ src, name }: AvatarProps) => {
  return (
    <div
      style={{ width: AVATAR_SIZE, height: AVATAR_SIZE }}
      className="group relative -ml-2 shrink-0 rounded-full bg-slate-300 ring-2 ring-white first:ml-0"
    >
      <Image alt={name} src={src} fill sizes="32px" className="rounded-full" />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100"
      >
        {name}
      </span>
    </div>
  );
};

export default Avatar;
