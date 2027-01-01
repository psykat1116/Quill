"use client";
import { createContext, useContext } from "react";

import { hasRole, Role } from "@/lib/roles";

interface Access {
  canEdit: boolean;
  canComment: boolean;
  /** Rename, share and delete */
  canManage: boolean;
}

const AccessContext = createContext<Access>({
  canEdit: false,
  canComment: false,
  canManage: false,
});

interface AccessProviderProps {
  role: Role;
  canManage: boolean;
  children: React.ReactNode;
}

export const AccessProvider = ({
  role,
  canManage,
  children,
}: AccessProviderProps) => (
  <AccessContext
    value={{
      canEdit: hasRole(role, "editor"),
      canComment: hasRole(role, "commenter"),
      canManage,
    }}
  >
    {children}
  </AccessContext>
);

/**
 * What the person can do with the open document. This only decides what to
 * show. Convex and Liveblocks enforce the same rules on the server.
 */
export const useAccess = () => useContext(AccessContext);
