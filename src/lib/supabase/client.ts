import { createBrowserClient } from "@supabase/ssr";
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://qywbudnhcokomiewmipw.supabase.co";
export const SUPABASE_ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "sb_publishable_ssIKdJ6cKcUhRSmuwy7l2A_YJj2SSt-";
export function createClient() { return createBrowserClient(SUPABASE_URL, SUPABASE_ANON); }
