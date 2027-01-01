"use client";
import Image from "next/image";
import { SignIn } from "@clerk/nextjs";

import DocumentPreview from "@/components/auth/DocumentPreview";
import AuthFormSkeleton from "@/components/skeletons/AuthFormSkeleton";

const REPOSITORY_URL = "https://github.com/psykat1116/Quill";

const AuthScreen = () => {
  return (
    <div className="flex min-h-dvh flex-col lg:grid lg:grid-cols-2">
      <header className="flex flex-col bg-brand-navy px-6 py-6 text-white sm:px-10 lg:justify-between lg:gap-8 lg:px-14 lg:py-10 xl:px-20">
        <div className="flex items-center gap-2.5">
          <Image src="/logo-light.svg" alt="" width={36} height={36} />
          <span className="text-xl font-bold">Quill</span>
        </div>
        <div>
          <h1 className="mt-4 max-w-lg text-2xl font-semibold leading-tight text-balance lg:mt-0 lg:text-4xl xl:text-5xl xl:leading-[1.15]">
            Write documents together, in real time
          </h1>
          {/* Only shown when the panel has room, so the page never scrolls for it */}
          <div className="mt-10 hidden lg:[@media(min-height:660px)]:block">
            <DocumentPreview />
          </div>
        </div>
        <a
          href={REPOSITORY_URL}
          target="_blank"
          rel="noreferrer"
          className="hidden self-start rounded-sm text-sm font-medium underline decoration-slate-500 underline-offset-4 transition-colors hover:decoration-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brand-cyan lg:inline-block"
        >
          View on GitHub
        </a>
      </header>

      <main className="flex flex-1 items-center justify-center bg-white px-4 py-4">
        <SignIn
          routing="hash"
          withSignUp
          fallback={<AuthFormSkeleton />}
          appearance={{
            variables: {
              colorPrimary: "#1d4ed8",
              fontFamily: "inherit",
              borderRadius: "0.5rem",
            },
            elements: {
              cardBox: { boxShadow: "none", border: "none" },
              card: { boxShadow: "none", border: "none" },
              formFieldInput: { minHeight: "2.75rem" },
              formButtonPrimary: { minHeight: "2.75rem" },
              socialButtonsBlockButton: { minHeight: "2.75rem" },
              socialButtonsIconButton: { minHeight: "2.75rem" },
            },
          }}
        />
      </main>
    </div>
  );
};

export default AuthScreen;
