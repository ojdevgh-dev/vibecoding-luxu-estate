import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

/**
 * Server-side Supabase client (uses the anon key for public read-only access).
 * Import this in Server Components and Route Handlers only.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);
