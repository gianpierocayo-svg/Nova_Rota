import { fmtPct } from "@/lib/custos";

export type Segmento = { nome: string; pct: number; tipo: "base" | "s1" | "s2" | "verificar" | "proposta" };

/** Pilha tarifária desenhada: cada camada é um bloco proporcional ao seu % sobre o valor aduaneiro. */
export function PilhaBarra({ segmentos, escala = 50, compacta = false, rotulos = true }: { segmentos: Segmento[]; escala?: number; compacta?: boolean; rotulos?: boolean }) {
  const total = segmentos.filter((s) => s.tipo !== "proposta" && s.tipo !== "verificar").reduce((a, s) => a + s.pct, 0);
  const marcas = Array.from({ length: escala / 10 + 1 }, (_, i) => i * 10);
  return (
    <div className={`pilha ${compacta ? "compacta" : ""}`} role="img"
      aria-label={`Pilha tarifária: ${segmentos.map((s) => `${s.nome} ${fmtPct(s.pct)}`).join(", ")}; total ${fmtPct(total)}`}>
      <div className="pilha-trilho">
        {segmentos.filter((s) => s.pct > 0).map((s) => (
          <div key={s.nome} className={`seg seg-${s.tipo}`} style={{ width: `${(s.pct / escala) * 100}%` }} title={`${s.nome}: ${fmtPct(s.pct)}`}>
            {!compacta && rotulos && s.pct / escala > 0.12 && <span>{s.nome.replace(" (a verificar)", "?")} <b>{fmtPct(s.pct)}</b></span>}
          </div>
        ))}
      </div>
      {!compacta && (
        <div className="pilha-escala" aria-hidden="true">
          {marcas.map((m) => <span key={m} style={{ left: `${(m / escala) * 100}%` }}>{m}%</span>)}
        </div>
      )}      {!compacta && !rotulos && (
        <div className="legenda" style={{ margin: "8px 0 0" }}>
          {segmentos.filter((s) => s.pct > 0).map((s) => (
            <span key={s.nome}><i className={`seg-${s.tipo}`} />{s.nome} <b className="mono">{fmtPct(s.pct)}</b></span>
          ))}
        </div>
      )}

    </div>
  );
}

/** Margem do exportador: o que sobra (lima) e o que se perde se absorver a tarifa (hachurado). */
export function MargemBarra({ antes, depois, prejuizo, escala = 50 }: { antes: number; depois: number | null; prejuizo?: boolean; escala?: number }) {
  const w = (x: number) => `${Math.max(0, Math.min(x, escala)) / escala * 100}%`;
  const fica = depois === null ? antes : prejuizo ? 0 : depois;
  return (
    <div className="margem">
      <div className="margem-trilho" aria-hidden="true">
        <div className="m-fica" style={{ width: w(fica) }} />
        {depois !== null && <div className="m-perde" style={{ width: w(antes - fica) }} />}
      </div>
      <div className="margem-txt">
        {depois === null ? <><b>{fmtPct(antes)}</b> <span className="muted">sem mudança</span></>
          : <><span className="muted">{fmtPct(antes)} →</span> <b className={prejuizo ? "neg" : ""}>{prejuizo ? "prejuízo" : fmtPct(depois)}</b></>}
      </div>
    </div>
  );
}

const CURTO: Record<string, string> = { "s301-brasil": "Seção 301 Brasil", "s301-flip": "Trabalho forçado", "proposta-2026-11-25": "Proposta 25/11" };

type PilhaLike = { camadas: { id: string; pct: number; status: string; proposta?: boolean }[] };

/** Converte a pilha calculada em segmentos desenháveis. basePct = imposto base em % do valor aduaneiro. */
export function segmentosDe(pilha: PilhaLike, basePct: number, piorCaso = false): Segmento[] {
  const segs: Segmento[] = [{ nome: "Base", pct: basePct, tipo: "base" }];
  let n = 0;
  for (const c of pilha.camadas) {
    if (c.status === "aplica") segs.push({ nome: CURTO[c.id] ?? c.id, pct: c.pct, tipo: c.proposta ? "proposta" : n++ === 0 ? "s1" : "s2" });
    else if (c.status === "verificar") segs.push({ nome: `${CURTO[c.id] ?? c.id} (a verificar)`, pct: c.pct, tipo: piorCaso ? "s2" : "verificar" });
  }
  return segs;
}
