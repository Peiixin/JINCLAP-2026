"use client";
import { useEffect, useState } from "react";

export function Countdown({ alvo }: { alvo: string }) {
  const [resta, setResta] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setResta(Math.max(0, new Date(alvo).getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [alvo]);
  if (resta === null) return null;
  if (resta === 0)
    return <p className="glow-text font-display text-xl font-bold text-accent">Os jogos começaram! 🏆</p>;
  const d = Math.floor(resta / 86400000);
  const h = Math.floor((resta % 86400000) / 3600000);
  const m = Math.floor((resta % 3600000) / 60000);
  const s = Math.floor((resta % 60000) / 1000);
  const itens = [
    { v: d, l: "dias" },
    { v: h, l: "horas" },
    { v: m, l: "min" },
    { v: s, l: "seg" },
  ];
  return (
    <div className="flex gap-2.5 sm:gap-3" role="timer" aria-label="Contagem regressiva para o início dos jogos">
      {itens.map((i) => (
        <div key={i.l} className="card min-w-[4.2rem] px-3 py-2.5 text-center sm:min-w-[4.6rem]">
          <p className="glow-text font-display text-2xl font-extrabold tabular-nums text-accent sm:text-3xl">
            {String(i.v).padStart(2, "0")}
          </p>
          <p className="text-[0.7rem] uppercase tracking-wider text-muted">{i.l}</p>
        </div>
      ))}
    </div>
  );
}
