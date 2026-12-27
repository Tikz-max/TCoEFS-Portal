import type { ReactNode } from "react";
import type { LayoutUser } from "../types";

/** The frame now comes from app/(dashboard)/layout.tsx. This keeps the older super-admin pages compiling. */
export function DashboardLayout({ children }: { user?: LayoutUser; activeItem?: string; notificationCount?: number; detailPanel?: ReactNode; detailPanelOpen?: boolean; badges?: Record<string, number>; children: ReactNode }) {
  return <>{children}</>;
}
