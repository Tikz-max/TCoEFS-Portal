import { redirect } from "next/navigation";

/** Loads a staff page's data, sending people without access somewhere useful. */
export async function forStaff<T>(path: string, load: () => Promise<T>, listPath?: string): Promise<T> {
  try {
    return await load();
  } catch (error) {
    const reason = error instanceof Error ? error.message : "";
    if (reason === "UNAUTHENTICATED") redirect(`/login?redirect=${encodeURIComponent(path)}`);
    if (reason === "FORBIDDEN") redirect(path === "/admin/dashboard" ? "/login" : "/admin/dashboard");
    if (listPath && (reason === "NOT_FOUND" || /not found\.$/i.test(reason))) redirect(listPath);
    throw error;
  }
}
