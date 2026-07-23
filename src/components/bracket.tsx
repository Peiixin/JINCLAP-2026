import { Jogo, FASES, Fase, ladoNome } from "@/lib/types";

const ordemFases: Fase[] = ["rodada_1", "rodada_2", "rodada_3", "oitavas", "quartas", "semifinal", "final", "terceiro_lugar"];

function MiniJogo({ j }: { j: Jogo }) {
  const fin = j.status === "finalizado" && j.placar_a != null && j.placar_b != null;
  const Lado = ({ lado }: { lado: "A" | "B" }) => {
    const placar = lado === "A" ? j.placar_a : j.placar_b;
    const logo = lado === "A" ? j.equipe_a?.logo_url : j.equipe_b?.logo_url;
    const venceu = fin && ((lado === "A" && j.placar_a! > j.placar_b!) || (lado === "B" && j.placar_b! > j.placar_a!));
    return (
      <div className={`flex items-center justify-between gap-2 px-3 py-2 text-sm transition-colors duration-200 ${venceu ? "bg-accent/10 font-bold text-accent" : ""}`}>
        <span className="flex min-w-0 items-center gap-2">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" aria-hidden className="h-5 w-5 shrink-0 rounded-full border border-line bg-white object-cover" />
          )}
          <span className="truncate">{ladoNome(j, lado)}</span>
        </span>
        {fin && <span className={`tabular-nums ${venceu ? "font-extrabold" : "text-muted"}`}>{placar}</span>}
      </div>
    );
  };
  return (
    <div className="card card-hover w-56 divide-y divide-line overflow-hidden">
      {j.numero != null && (
        <p className="bg-card-2 px-3 py-1.5 text-[10px] font-bold uppercase tracking-widest text-muted">
          Jogo {j.numero}
        </p>
      )}
      <Lado lado="A" />
      <Lado lado="B" />
    </div>
  );
}

export function Bracket({ jogos }: { jogos: Jogo[] }) {
  const fases = ordemFases.filter((f) => jogos.some((j) => j.fase === f));
  if (fases.length === 0)
    return <p className="card p-6 text-sm text-muted">O chaveamento desta modalidade será gerado após a fase classificatória.</p>;
  return (
    <div className="overflow-x-auto pb-3">
      <div className="flex min-w-max gap-8 md:gap-10">
        {fases.map((f) => (
          <div key={f} className="flex flex-col gap-4">
            <p className="border-b-2 border-primary pb-1.5 text-center font-display text-xs font-extrabold uppercase tracking-widest text-accent">
              {FASES[f]}
            </p>
            <div className="flex flex-1 flex-col justify-around gap-4">
              {jogos.filter((j) => j.fase === f).sort((a, b) => (a.numero ?? 0) - (b.numero ?? 0))
                .map((j) => <MiniJogo key={j.id} j={j} />)}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
