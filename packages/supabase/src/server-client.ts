import { createServerClient as createSSRClient } from "@supabase/ssr";
import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";

/**
 * Acts as the person who is signed in: the database sees their token, so its
 * own access rules apply. Only for functions that ask who is calling
 * (`auth.uid()`), such as somebody's own sessions and backup codes.
 */
export async function createPersonClient() {
  const cookieStore = await cookies();

  return createSSRClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method is called from a Server Component.
            // This can be ignored if you have middleware refreshing sessions.
          }
        },
      },
    }
  );
}

/**
 * For the server's own work. `auth` and `storage` know who is signed in, data
 * is read and written with the server's key. Without this split the library
 * sends the person's token along with every query, and all tables would have
 * to be open to everybody who has an account. The database does not check
 * roles here: call requireRole() or requirePermission() first.
 */
export async function createServerClient() {
  const person = await createPersonClient();
  const server = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );

  return new Proxy(person, {
    get(target, key) {
      const owner = key === "from" || key === "rpc" ? server : target;
      const value = Reflect.get(owner, key, owner);
      return typeof value === "function" ? value.bind(owner) : value;
    },
  });
}
