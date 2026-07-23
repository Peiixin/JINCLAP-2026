import { Linha } from "@/lib/classificacao";

export function TabelaClassificacao({ linhas, titulo }: { linhas: Linha[]; titulo?: string }) {
  if (linhas.length === 0) return null;
  return (
    <div className="card overflow-hidden">
      {titulo && (
        <p className="border-b border-line bg-card-2 px-4 py-2.5 font-display text-sm font-extrabold tracking-wide">
          {titulo}
        </p>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[34rem] text-sm">
          <thead>
            <tr className="border-b border-line bg-card-2/60 text-left text-[0.7rem] uppercase tracking-wider text-muted">
              <th className="px-4 py-2.5">#</th>
              <th className="px-2 py-2.5">Equipe</th>
              <th className="px-2 py-2.5 text-center">P</th>
              <th className="px-2 py-2.5 text-center">J</th>
              <th className="px-2 py-2.5 text-center">V</th>
              <th className="px-2 py-2.5 text-center">E</th>
              <th className="px-2 py-2.5 text-center">D</th>
              <th className="px-2 py-2.5 text-center">GP</th>
              <th className="px-2 py-2.5 text-center">GC</th>
              <th className="px-2 py-2.5 text-center">SG</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {linhas.map((l, i) => (
              <tr key={l.id} className={`transition-colors duration-200 hover:bg-card-2/50 ${i === 0 ? "bg-accent/10" : i === 1 ? "bg-accent/5" : ""}`}>
                <td className="px-4 py-2.5">
                  <span className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-extrabold ${i === 0 ? "bg-gradient-to-br from-primary to-accent text-white shadow-[0_0_10px_#ff5a3659]" : "bg-card-2 text-muted"}`}>
                    {i + 1}
                  </span>
                </td>
                <td className="px-2 py-2.5">
                  <span className="flex items-center gap-2">
                    {l.logo_url && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={l.logo_url} alt="" aria-hidden className="h-6 w-6 shrink-0 rounded-full border border-line bg-white object-cover" />
                    )}
                    <span className="font-semibold">{l.nome}</span>
                    {l.turma && <span className="text-xs text-muted">{l.turma}</span>}
                  </span>
                </td>
                <td className="px-2 py-2.5 text-center font-extrabold tabular-nums text-accent">{l.pontos}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.jogos}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.vitorias}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.empates}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.derrotas}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.gp}</td>
                <td className="px-2 py-2.5 text-center tabular-nums text-muted">{l.gc}</td>
                <td className="px-2 py-2.5 text-center font-semibold tabular-nums">{l.sg}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
