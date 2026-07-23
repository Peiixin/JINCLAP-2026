import { createServer } from "@/lib/supabase/server";
import { Camera, ExternalLink } from "lucide-react";
export const revalidate = 60;
export const metadata = { title: "Galeria" };
export default async function Galeria() {
  const sb = await createServer();
  const { data } = await sb.from("configuracoes").select("valor").eq("chave", "link_galeria").single();
  const link = data?.valor;
  return (<div className="mx-auto max-w-3xl px-4 py-16 text-center"><div className="card p-10"><Camera size={48} className="mx-auto mb-4 text-accent" /><h1 className="mb-2 font-display text-3xl font-black tracking-tight md:text-4xl">Galeria de fotos</h1><p className="mb-6 text-muted">Todas as fotos oficiais do JINCLAP 2026 ficam no nosso Drive.</p>{link ? (<a href={link} target="_blank" rel="noopener noreferrer" className="btn-primary">Abrir galeria no Drive <ExternalLink size={16} /></a>) : (<p className="text-sm text-muted">O link da galeria será divulgado em breve.</p>)}</div></div>);
}
