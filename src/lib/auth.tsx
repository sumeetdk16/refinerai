import { SignInButton, UserButton, useAuth, useClerk, useUser } from "@clerk/clerk-react";
import { useCallback, useMemo, type ReactNode } from "react";
import { CLERK_KEY } from "./config";

export type Session = {
  isLoaded: boolean;
  isSignedIn: boolean;
  getToken: () => Promise<string | null>;
  email: string;
  name: string;
  id: string;
};

function useClerkSession(): Session {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const { user } = useUser();
  const token = useCallback(async () => (isSignedIn ? getToken() : null), [isSignedIn, getToken]);
  const email = user?.primaryEmailAddress?.emailAddress ?? "";
  const name = user?.fullName || user?.firstName || "";
  const id = user?.id ?? "";
  return useMemo(() => ({ isLoaded, isSignedIn: !!isSignedIn, getToken: token, email, name, id }), [isLoaded, isSignedIn, token, email, name, id]);
}

const guest: Session = { isLoaded: true, isSignedIn: false, getToken: async () => null, email: "", name: "", id: "" };
function useGuestSession(): Session {
  return guest;
}

/** Works with or without a Clerk key: without one, everyone is a guest. */
export const useSession = CLERK_KEY ? useClerkSession : useGuestSession;

export function SignIn({ children }: { children: ReactNode }) {
  if (!CLERK_KEY) return null;
  return <SignInButton mode="modal">{children}</SignInButton>;
}

export function Account() {
  if (!CLERK_KEY) return null;
  return <UserButton appearance={{ elements: { avatarBox: { width: 34, height: 34 } } }} />;
}

export function useOpenSignIn() {
  if (!CLERK_KEY) return () => {};
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const clerk = useClerk();
  return () => clerk.openSignIn();
}
