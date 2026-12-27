import "../../components.css";

/** Only the older super-admin screens still use components.css, so no other page loads it. */
export default function SuperAdminLayout({ children }: { children: React.ReactNode }) {
  return children;
}
