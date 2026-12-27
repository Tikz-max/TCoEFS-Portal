import { adminClient } from "./admin";

/** Email addresses by user id. They live in Supabase Auth, not in any table the portal can query. */
export async function userEmails(userIds: string[]): Promise<Map<string, string>> {
  const found = await Promise.all(
    [...new Set(userIds)].map(async (id) => {
      const { data } = await adminClient.auth.admin.getUserById(id);
      return [id, data?.user?.email ?? ""] as const;
    }),
  );
  return new Map(found.filter(([, email]) => email));
}
