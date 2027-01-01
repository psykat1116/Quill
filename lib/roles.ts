// Shared by the browser and Convex, so keep this file free of "@/" imports

/** From least to most access */
export const ROLES = ["viewer", "commenter", "editor"] as const;
export type Role = (typeof ROLES)[number];

export const hasRole = (role: Role, needed: Role) =>
  ROLES.indexOf(role) >= ROLES.indexOf(needed);
