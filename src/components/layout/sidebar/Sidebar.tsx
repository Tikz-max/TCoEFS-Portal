import type { LayoutUser } from "../types";

/** The menu now comes from app/(dashboard)/layout.tsx. This keeps the older super-admin pages compiling. */
export function Sidebar(_: { user: LayoutUser; activeItem?: string; badges?: Record<string, number> }) {
  return null;
}
