import { createClient } from "@supabase/supabase-js";

/**
 * For public pages that only read. It never touches the visitor's cookies,
 * so Next.js can keep the finished page and serve it at once. Use
 * createServerClient for anything that writes or depends on who is asking.
 */
export function createReadClient() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}
