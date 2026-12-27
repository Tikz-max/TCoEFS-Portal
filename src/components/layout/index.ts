/* ============================================================================
   Layout Shells — Public API
   Import layout components from here. Never import directly from sub-folders.
   ============================================================================ */

export { DashboardLayout } from "./dashboard-layout/DashboardLayout";
export { Sidebar } from "./sidebar/Sidebar";
export { DetailPanel } from "./detail-panel/DetailPanel";

export type {
  UserRole,
  LayoutUser,
  NavLink,
  SidebarItem,
  SidebarSection,
  PublicPage,
} from "./types";
export type { DetailPanelSectionProps } from "./detail-panel/DetailPanel";
