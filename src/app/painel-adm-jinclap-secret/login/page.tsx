"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { Lock } from "lucide-react";
export default function Login() {
  const [email, setEmail] = useState(""); const [senha, setSenha] = useState(""); const [erro, setErro] = useState(""); const [carregando, setCarregando] = useState(false); const router = useRouter();
  async function entrar(e: React.FormEvent) { e.preventDefault(); setErro(""); setCarregando(true); const sb = createClient(); const { error } = await sb.auth.signInWithPassword({ email, password: senha }); setCarregando(false); if (error) { setErro("Usuário ou senha incorretos."); return; } router.push("/painel-adm-jinclap-secret"); router.refresh(); }
  return (<div className="flex min-h-screen items-center justify-center px-4"><form onSubmit={entrar} className="card w-full max-w-sm space-y-4 p-8"><div className="text-center"><span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-accent shadow-[0_0_16px_#e1261c66]"><Lock size={22} /></span><h1 className="font-display text-xl font-black">Painel JINCLAP</h1><p className="text-sm text-muted">Acesso restrito à organização</p></div><input type="email" placeholder="Usuário (e-mail)" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus /><input type="password" placeholder="Senha" value={senha} onChange={(e) => setSenha(e.target.value)} required />{erro && <p className="text-sm text-red-400">{erro}</p>}<button disabled={carregando} className="btn-primary w-full disabled:opacity-50">{carregando ? "Entrando…" : "Entrar"}</button></form></div>);
}
