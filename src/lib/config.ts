/** RefractAI's own server (the functions in /api). In local dev it calls the live deployment. */
export const API_URL = ((import.meta.env.VITE_API_URL as string | undefined) || (import.meta.env.DEV ? "https://refractai-app.vercel.app" : "")).replace(/\/+$/, "");
/** Publishable key (safe to ship in client code). Override with VITE_CLERK_PUBLISHABLE_KEY in .env.local. */
export const CLERK_KEY = (import.meta.env.VITE_CLERK_PUBLISHABLE_KEY as string | undefined) || "pk_test_d2lubmluZy1oYWxpYnV0LTY3NzQuY2xlcmsuYWNjb3VudHMuZGV2JA";

/** Free refinements: guests get 3 in total, signed-in users 3 a day. */
export const LIMITS = { refinements: 3 };
export const GUEST_KEY = "refinerai_guest_refinements_used";
export const ROLES_KEY = "customExpertRoles";
export const LIBRARY_KEY = "refractai_library";
export const DAILY_KEY = "refractai_daily";
