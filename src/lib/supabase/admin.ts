import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/types/database.types";

/**
 * Supabase admin client — uses the service role key.
 *
 * THIS CLIENT BYPASSES ROW LEVEL SECURITY (RLS).
 *
 * Use ONLY for:
 * - Server-side administrative operations (payment verification, role assignment)
 * - Background jobs and webhook handlers
 * - Certificate generation
 * - Audit log writes that must succeed regardless of user context
 *
 * NEVER:
 * - Import this in Client Components
 * - Expose SUPABASE_SERVICE_ROLE_KEY to the browser
 * - Use this for regular user data reads/writes (use the server client instead)
 *
 * The client is created on first use, so a build does not need the keys.
 * Route Handlers and Server Actions that need admin access import this directly.
 *
 * Usage:
 *   import { adminClient } from "@/lib/supabase/admin";
 *   const { data } = await adminClient.from("payments").update({ status: "verified" }).eq("id", id);
 */

type AdminClient = ReturnType<typeof createClient<Database>>;
let client: AdminClient | undefined;

function getClient(): AdminClient {
  if (client) return client;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url) throw new Error("NEXT_PUBLIC_SUPABASE_URL is not set.");
  if (!key) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set.");
  // Server-only: it must never store or refresh a user session.
  client = createClient<Database>(url, key, { auth: { autoRefreshToken: false, persistSession: false, detectSessionInUrl: false } });
  return client;
}

export const adminClient = new Proxy({} as AdminClient, {
  get(_target, name) {
    const real = getClient();
    const value = Reflect.get(real, name, real);
    return typeof value === "function" ? value.bind(real) : value;
  },
});
