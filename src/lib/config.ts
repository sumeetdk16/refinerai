export const API_URL = (import.meta.env.VITE_API_URL || "https://refinerai-backend.onrender.com").replace(/\/+$/, "");
/** Publishable key (safe to ship in client code). Override with VITE_CLERK_PUBLISHABLE_KEY in .env.local. */
export const CLERK_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) || "pk_test_bXVzaWNhbC1mYXduLTkzLmNsZXJrLmFjY291bnRzLmRldiQ";

/** Free-plan limits, same as the original app. */
export const LIMITS = { refinements: 3, savedPrompts: 1 };
export const GUEST_KEY = "refinerai_guest_refinements_used";
export const ROLES_KEY = "customExpertRoles";

export const SOCIALS = {
  linkedin: "",
  github: "",
  x: "",
  peerlist: "",
};
