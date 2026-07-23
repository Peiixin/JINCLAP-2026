import type { ReactNode } from "react";

/** Título de seção padronizado com barra vermelho→laranja e ação opcional à direita. */
export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-4 flex items-center justify-between gap-3">
      <h2 className="section-title text-lg md:text-xl">{children}</h2>
      {action}
    </div>
  );
}
