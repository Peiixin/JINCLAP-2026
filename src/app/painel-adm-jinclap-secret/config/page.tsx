"use client";
import { useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { Check } from "lucide-react";
export default function AdminConfig() {
  const sb = useMemo(() => createClient(), []);
  const [valores, setValores] = useState<Record<string, string>>({}); const [msg, setMsg] = useState("");
  const carregar = useCallback(async () => { const { data } = await sb.from("configuracoes").select("*"); setValores(Object.fromEntries((data ?? []).map((c) => [c.chave, c.valor]))); }, [sb]);
  useEffect(() => { carregar(); }, [carregar]);
  async function salvar(e: React.FormEvent) { e.preventDefault(); for (const [chave, valor] of Object.entries(valores)) { await sb.from("configuracoes").upsert({ chave, valor }); } setMsg("Configurações salvas."); }
  const campos = [{ chave: "nome_evento", rotulo: "Nome do evento" },{ chave: "data_inicio", rotulo: "Data/hora de início (para o contador)", tipo: "datetime-local" },{ chave: "link_galeria", rotulo: "Link da galeria (Google Drive)" }];
  return (<div className="space-y-6"><h1 className="font-display text-2xl font-black">Configurações</h1>{msg && <p className="card border-accent/40 p-3 text-sm text-accent">{msg}</p>}<form onSubmit={salvar} className="card space-y-4 p-6">{campos.map((c) => (<div key={c.chave}><label className="mb-1 block text-sm font-semibold">{c.rotulo}</label><input type={c.tipo ?? "text"} value={valores[c.chave] ?? ""} onChange={(e) => setValores({ ...valores, [c.chave]: e.target.value })} /></div>))}<p className="text-xs text-muted">Observação: usuários do painel (admin/editor) são criados em Supabase → Authentication → Users.</p><button className="btn-primary !px-4 !py-2 text-sm"><Check size={16} /> Salvar</button></form></div>);
}
