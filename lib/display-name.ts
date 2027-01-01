interface Person {
  firstName: string | null;
  fullName?: string | null;
  primaryEmailAddress: { emailAddress: string } | null;
}

/** Leaves out the email domain, because guests can see these names too */
export const getDisplayName = (user: Person) =>
  user.fullName ||
  user.firstName ||
  user.primaryEmailAddress?.emailAddress.split("@")[0] ||
  "Anonymous";
