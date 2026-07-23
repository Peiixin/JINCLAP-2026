"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X, Search } from "lucide-react";
import { LOGO_JINCLAP } from "@/lib/logos";

const links = [
  { href: "/", label: "Início" },
  { href: "/jogos", label: "Jogos" },
  { href: "/palpites", label: "Palpites" },
  { href: "/modalidades", label: "Modalidades" },
  { href: "/resultados", label: "Resultados" },
  { href: "/classificacoes", label: "Classificações" },
  { href: "/chaveamentos", label: "Chaveamentos" },
  { href: "/equipes", label: "Equipes" },
  { href: "/participantes", label: "Participantes" },
  { href: "/avisos", label: "Avisos" },
  { href: "/galeria", label: "Galeria" },
];

export function Navbar() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  if (path?.startsWith("/painel-adm-jinclap-secret")) return null;
  return (
    <header className="sticky top-0 z-50 border-b border-line bg-header/95 shadow-lg shadow-black/30 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-display font-extrabold tracking-tight">
          <span className="flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl shadow-[0_0_16px_#e1261c66]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LOGO_JINCLAP} alt="Logo JINCLAP 2026" className="h-full w-full object-cover" />
          </span>
          <span className="text-base">
            JINCLAP <span className="text-accent">2026</span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex" aria-label="Navegação principal">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className={`rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 ${
                path === l.href
                  ? "bg-primary text-white shadow-[0_0_16px_#e1261c59]"
                  : "text-muted hover:bg-card-2 hover:text-txt"
              }`}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href="/pesquisa"
            className="ml-2 flex items-center gap-1.5 rounded-lg border border-line bg-card-2 px-3.5 py-2 text-sm font-medium text-muted transition-colors duration-200 hover:border-accent/60 hover:text-txt"
          >
            <Search size={14} /> Pesquisar
          </Link>
        </nav>

        <div className="flex items-center gap-1 lg:hidden">
          <Link
            href="/pesquisa"
            aria-label="Pesquisar"
            className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-card-2 hover:text-txt"
          >
            <Search size={20} />
          </Link>
          <button
            onClick={() => setOpen(!open)}
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            aria-expanded={open}
            className="flex h-11 w-11 items-center justify-center rounded-xl text-muted transition-colors hover:bg-card-2 hover:text-txt"
          >
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {open && (
        <nav className="border-t border-line bg-header lg:hidden" aria-label="Menu móvel">
          <div className="mx-auto grid max-w-7xl grid-cols-2 gap-1.5 px-4 py-4">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                onClick={() => setOpen(false)}
                className={`rounded-xl px-4 py-3 text-[0.95rem] font-medium transition-colors duration-200 ${
                  path === l.href
                    ? "bg-primary text-white shadow-[0_0_16px_#e1261c59]"
                    : "bg-card-2/60 text-muted active:bg-card-2"
                }`}
              >
                {l.label}
              </Link>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}
