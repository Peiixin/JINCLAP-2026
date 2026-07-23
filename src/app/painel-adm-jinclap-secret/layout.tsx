"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
import { LayoutDashboard, CalendarDays, Megaphone, Shield, Users, FileUp, Settings, LogOut, Trophy, ImagePlus } from "lucide-react";
const BASE = "/painel-adm-jinclap-secret";
const itens = [{ href: BASE, label: "Dashboard", Icone: LayoutDashboard },{ href: `${BASE}/jogos`, label: "Jogos e placares", Icone: CalendarDays },{ href: `${BASE}/avisos`, label: "Avisos", Icone: Megaphone },{ href: `${BASE}/equipes`, label: "Equipes", Icone: Shield },{ href: `${BASE}/participantes`, label: "Participantes", Icone: Users },{ href: `${BASE}/importar`, label: "Importar planilha", Icone: FileUp },{ href: `${BASE}/logos`, label: "Logos", Icone: ImagePlus },{ href: `${BASE}/config`, label: "Configurações", Icone: Settings }];
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const path = usePathname(); const router = useRouter();
  if (path === `${BASE}/login`) return <>{children}</>;
  async function sair() { await createClient().auth.signOut(); router.push(`${BASE}/login`); router.refresh(); }
  return (<div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 lg:flex-row"><aside className="lg:w-56 lg:shrink-0"><div className="card p-3"><p className="mb-3 flex items-center gap-2 px-2 font-display text-sm font-black"><Trophy size={16} className="text-accent" /> Painel JINCLAP</p><nav className="flex gap-1 overflow-x-auto lg:flex-col">{itens.map((i) => (<Link key={i.href} href={i.href} className={`flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-sm font-medium transition-colors duration-200 ${path === i.href ? "bg-primary text-white shadow-[0_0_14px_#e1261c59]" : "text-muted hover:bg-card-2 hover:text-txt"}`}><i.Icone size={16} /> {i.label}</Link>))}<button onClick={sair} className="flex items-center gap-2 whitespace-nowrap rounded-lg px-3 py-2.5 text-left text-sm font-medium text-red-400 transition-colors duration-200 hover:bg-red-400/10"><LogOut size={16} /> Sair</button></nav></div></aside><div className="min-w-0 flex-1">{children}</div></div>);
}
