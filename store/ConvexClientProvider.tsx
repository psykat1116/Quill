"use client";
import {
  ConvexReactClient,
  AuthLoading,
  Authenticated,
  Unauthenticated,
} from "convex/react";
import { ReactNode } from "react";
import { usePathname } from "next/navigation";
import { ClerkProvider, useAuth } from "@clerk/nextjs";
import { ConvexProviderWithClerk } from "convex/react-clerk";

import AuthScreen from "@/components/auth/AuthScreen";
import HomeSkeleton from "@/components/skeletons/HomeSkeleton";
import DocumentSkeleton from "@/components/skeletons/DocumentSkeleton";

const convex = new ConvexReactClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export function ConvexClientProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <ClerkProvider
      publishableKey={process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY!}
      localization={{
        signIn: { start: { titleCombined: "Sign in or create an account" } },
      }}
    >
      <ConvexProviderWithClerk useAuth={useAuth} client={convex}>
        <Authenticated>{children}</Authenticated>
        <Unauthenticated>
          <AuthScreen />
        </Unauthenticated>
        <AuthLoading>
          {pathname.startsWith("/document/") ? (
            <DocumentSkeleton />
          ) : (
            <HomeSkeleton />
          )}
        </AuthLoading>
      </ConvexProviderWithClerk>
    </ClerkProvider>
  );
}
