import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/navbar";
import { PATROCINADORES, LOGO_JINCLAP, LOGO_ESCOLA } from "@/lib/logos";

/* eslint-disable @next/next/no-img-element */

export const metadata: Metadata = {
  title: { default: "JINCLAP 2026 — Jogos Interclasses", template: "%s | JINCLAP 2026" },
  description:
    "Portal oficial dos Jogos Interclasses JINCLAP 2026: cronograma, resultados, classificações, chaveamentos, equipes e participantes.",
  openGraph: { title: "JINCLAP 2026", description: "Jogos Interclasses — cronograma, resultados e classificações em tempo real." },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className="dark">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Outfit:wght@600;700;800;900&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        <Navbar />
        <main>{children}</main>
        <footer className="mt-16 border-t border-line bg-header/85">
          <div className="mx-auto max-w-7xl px-4 py-10">
            <div className="mb-8">
              <p className="mb-4 text-center text-xs font-bold uppercase tracking-[0.2em] text-muted">
                Patrocinadores
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 md:gap-4">
                {PATROCINADORES.map((p) => (
                  <span
                    key={p.nome}
                    title={p.nome}
                    className="flex h-14 w-24 items-center justify-center overflow-hidden rounded-xl bg-white p-1.5 shadow-md transition-transform duration-200 hover:scale-105 md:h-16 md:w-28"
                  >
                    <img src={p.logo} alt={`Logo ${p.nome}`} className="max-h-full max-w-full object-contain" />
                  </span>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center gap-3 border-t border-line pt-8 text-center">
              <div className="flex items-center gap-4">
                <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl shadow-[0_0_16px_#e1261c40]">
                  <img src={LOGO_JINCLAP} alt="Logo JINCLAP 2026" className="h-full w-full object-cover" />
                </span>
                <span className="flex h-12 w-12 items-center justify-center overflow-hidden rounded-xl bg-white p-1 shadow-md">
                  <img src={LOGO_ESCOLA} alt="Logo EREFEMAPC" className="max-h-full max-w-full object-contain" />
                </span>
              </div>
              <p className="font-display text-lg font-extrabold tracking-tight">
                JINCLAP <span className="text-accent">2026</span>
              </p>
              <p className="text-sm text-muted">
                Jogos Interclasses · EREFEMAPC — Escola de Referência em Ensino Fundamental e Médio de Aplicação Professor Chaves
              </p>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}
