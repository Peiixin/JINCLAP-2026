import { NextResponse } from "next/server";
import { createServer } from "@/lib/supabase/server";

// Recebe o retorno do Google, troca o código pela sessão e volta pra página de origem.
export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/palpites";

  if (code) {
    const sb = await createServer();
    const { error } = await sb.auth.exchangeCodeForSession(code);
    if (!error) {
      return NextResponse.redirect(`${origin}${next}`);
    }
  }
  return NextResponse.redirect(`${origin}${next}?erro=login`);
}
