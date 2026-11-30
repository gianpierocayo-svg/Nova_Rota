"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { PRODUTOS } from "@/data/portfolio";
import { MEDIDAS } from "@/data/medidas";
import { HTS_POR_CODIGO } from "@/data/hts";
import { pilhaTarifaria } from "@/lib/tarifas";
import { calcular, fobParaManterCustoPosto, fmtPct, fmtUSD } from "@/lib/custos";

const CENARIOS = [
  { id: "antes", nome: "1º jul: antes das medidas", data: "2026-07-01T12:00:00-03:00", proposta: false },
  { id: "s301", nome: "23 jul: só a Seção 301 Brasil", data: "2026-07-23T12:00:00-03:00", proposta: false },
  { id: "hoje", nome: "Hoje: 25% + 12,5%", data: "", proposta: false },
  { id: "proposta", nome: "Hoje + proposta de 25/11 (consulta pública)", data: "", proposta: true },
];

interface Aviso { title: string; publication_date: string; html_url: string; type: string; agency: string }

export default function Vigilancia() {
  const [cen, setCen] = useState("hoje");
  const [feed, setFeed] = useState<{ ao_vivo: boolean; itens: Aviso[] } | null>(null);
  useEffect(() => { fetch("/api/federal-register").then((r) => r.json()).then(setFeed).catch(() => setFeed({ ao_vivo: false, itens: [] })); }, []);

  const idx = CENARIOS.findIndex((c) => c.id === cen);
  const calc = (i: number) => {
    const c = CENARIOS[i];
    const data = c.data ? new Date(c.data) : new Date();
    return PRODUTOS.map((p) => {
      const base = HTS_POR_CODIGO[p.hts].base;
      const pilha = pilhaTarifaria(p, { data, incluirPropostas: c.proposta });
      return { p, adicional: pilha.adicionalMin, custo: calcular(p, base, pilha.adicionalMin).custoPostoComprador, abs: fobParaManterCustoPosto(p, base, pilha.adicionalMin) };
    });
  };
  const atual = useMemo(() => calc(idx), [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const anterior = useMemo(() => (idx > 0 ? calc(idx - 1) : null), [idx]); // eslint-disable-line react-hooks/exhaustive-deps
  const mudaram = anterior ? atual.filter((a, i) => a.adicional !== anterior[i].adicional) : [];

  return (
    <main className="wrap" style={{ padding: "24px 20px 40px" }}>
      <h1 style={{ marginTop: 0, fontSize: 28 }}>Vigilância de regras</h1>
      <p className="muted" style={{ marginTop: 0 }}>Cada mudança de regra vira um recálculo do portfólio: quais produtos mudam, quanto e com que fonte.</p>
      <div className="grid2">
        <section className="card">
          <h2>Linha do tempo das medidas (dados versionados)</h2>
          {[...MEDIDAS].sort((a, b) => a.vigenciaDesde.localeCompare(b.vigenciaDesde)).map((m) => (
            <div className="layer" key={m.id}>
              <div>
                <b>{m.nome}</b> {m.proposta ? <span className="badge b-amber">proposta</span> : <span className="badge b-mute">vigente desde {new Date(m.vigenciaDesde).toLocaleDateString("pt-BR")}</span>}
                <div className="muted"><a href={m.fonte.url} target="_blank" rel="noreferrer">{m.fonte.nome}</a> · {m.verificadoEm ? "verificado em fonte primária" : "pendente de verificação"}</div>
              </div>
              <b className="num">+{fmtPct(m.pct)}</b>
            </div>
          ))}
        </section>
        <section className="card">
          <h2>Avisos do Federal Register sobre Brasil e Seção 301</h2>
          {!feed && <p className="muted">Consultando…</p>}
          {feed && <p className="muted" style={{ marginTop: 0 }}>{feed.ao_vivo ? "Consulta ao vivo na API pública do Federal Register." : "API indisponível agora. Mostrando o último aviso conhecido."}</p>}
          {feed?.itens.slice(0, 6).map((a) => (
            <div className="layer" key={a.html_url}>
              <div><a href={a.html_url} target="_blank" rel="noreferrer">{a.title}</a><div className="muted">{a.agency} · {a.type}</div></div>
              <span className="muted num">{new Date(a.publication_date + "T12:00:00").toLocaleDateString("pt-BR")}</span>
            </div>
          ))}
        </section>
      </div>

      <section className="card" style={{ marginTop: 16 }}>
        <h2>Recalcular o portfólio</h2>
        <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 12 }}>
          {CENARIOS.map((c) => <button key={c.id} className={`btn ${cen === c.id ? "" : "sec"}`} onClick={() => setCen(c.id)}>{c.nome}</button>)}
        </div>
        {anterior && (
          <p className={mudaram.length ? "notice" : "muted"}>
            {mudaram.length
              ? `Alerta: ${mudaram.length} produto(s) mudaram em relação ao cenário anterior: ${mudaram.map((m) => m.p.nome).join(", ")}.`
              : "Nenhum produto do portfólio muda em relação ao cenário anterior. A vigilância também serve para dizer “isto não te afeta”."}
          </p>
        )}
        <div className="scroll">
          <table>
            <thead><tr><th>Produto</th><th>HTSUS</th><th className="num">Adicional</th><th className="num">Custo posto</th><th className="num">Margem se absorver</th><th></th></tr></thead>
            <tbody>
              {atual.map((a, i) => {
                const mudou = anterior && anterior[i].adicional !== a.adicional;
                return (
                  <tr key={a.p.id} style={{ background: mudou ? "#fff7ed" : undefined }}>
                    <td><b>{a.p.nome}</b></td><td><code className="hts">{a.p.hts}</code></td>
                    <td className="num">{anterior && mudou ? `+${fmtPct(anterior[i].adicional)} → ` : ""}<b>+{fmtPct(a.adicional)}</b></td>
                    <td className="num">{fmtUSD(a.custo)}</td>
                    <td className="num">{a.adicional > 0 ? (a.abs.prejuizo ? "prejuízo" : fmtPct(a.abs.margemPct)) : "—"}</td>
                    <td><Link href={`/produto/${a.p.id}`}>detalhes</Link></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
