/* ============================================================
   SUPER ADMIN PERMISSION PREVIEW (TN-22 D-26, TN-77 S-24 / S-25; Maryam 14 Dec 2026).
   The prototype has one signed-in Super Admin, so a page can never show what a role with
   fewer permissions sees. This picks a permission set for the preview (the ⋮ prototype
   menu, Super Admin portal only). The product reads the real permissions; the RULE each
   page follows is the same: a panel or control whose permission is missing is NOT DRAWN
   (never greyed), and what remains reflows to close the gap.
   ============================================================ */
export type Perm =
  | "users.view" | "courses.view" | "interviews.view" | "levelling.view" | "finance.view"
  | "settings.edit" | "fee.change";

export const PREVIEW_ROLES = {
  sa: { label: "Super Admin (every permission)", perms: ["users.view", "courses.view", "interviews.view", "levelling.view", "finance.view", "settings.edit", "fee.change"] },
  admin: { label: "Admin (no Finance, no Change fee)", perms: ["users.view", "courses.view", "interviews.view", "levelling.view", "settings.edit"] },
  reviewer: { label: "Reviewer (Settings view only)", perms: ["interviews.view", "levelling.view"] },
  dash: { label: "Dashboard: View only", perms: [] },
} satisfies Record<string, { label: string; perms: Perm[] }>;

export type PreviewRole = keyof typeof PREVIEW_ROLES;
export const can = (role: PreviewRole, p: Perm) => (PREVIEW_ROLES[role].perms as readonly Perm[]).includes(p);
