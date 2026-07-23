import { createServer } from "@/lib/supabase/server";
import { Aviso } from "@/lib/types";
import { Megaphone, Clock, MapPin, AlertTriangle, Info, Pin } from "lucide-react";
export const revalidate = 30;
export const metadata = { title: "Avisos" };
const tipoInfo: Record<string, { rotulo: string; cor: string; Icone: typeof Info }> = { geral: { rotulo: "Geral", cor: "text-accent", Icone: Info }, horario: { rotulo: "Mudança de horário", cor: "text-yellow-400", Icone: Clock }, local: { rotulo: "Mudança de local", cor: "text-yellow-400", Icone: MapPin }, suspensao: { rotulo: "Suspensão", cor: "text-red-400", Icone: AlertTriangle }, urgente: { rotulo: "Urgente", cor: "text-red-400", Icone: Megaphone } };
export default async function Avisos() {
  const sb = await createServer();
  const { data } = await sb.from("avisos").select("*").eq("publicado", true).order("fixado", { ascending: false }).order("created_at", { ascending: false });
  const avisos = (data ?? []) as Aviso[];
  return (<div className="mx-auto max-w-3xl px-4 py-8"><h1 className="mb-6 font-display text-3xl font-black tracking-tight md:text-4xl">Avisos</h1>{avisos.length === 0 ? (<p className="card p-8 text-center text-muted">Nenhum aviso publicado no momento.</p>) : (<div className="space-y-3">{avisos.map((a) => { const t = tipoInfo[a.tipo] ?? tipoInfo.geral; return (<div key={a.id} className="card p-5"><div className="mb-1 flex items-center gap-2 text-xs font-semibold"><t.Icone size={14} className={t.cor} /><span className={t.cor}>{t.rotulo}</span>{a.fixado && <Pin size={12} className="text-muted" />}<span className="ml-auto text-muted">{new Date(a.created_at).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })}</span></div><p className="font-bold">{a.titulo}</p><p className="mt-1 whitespace-pre-line text-sm text-muted">{a.mensagem}</p></div>); })}</div>)}</div>);
}
