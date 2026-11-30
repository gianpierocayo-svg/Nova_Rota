"use client";

import { useState } from "react";
import { HTS_POR_CODIGO } from "@/data/hts";
import { pilhaTarifaria, descreverAliquota } from "@/lib/tarifas";
import { calcular, fmtPct, fmtUSD, PREMISSAS_PADRAO } from "@/lib/custos";
import type { Candidato } from "@/lib/classificar";

const EXEMPLOS = ["Bota masculina de couro para trabalho, solado de borracha", "Camiseta esportiva dry fit de poliéster", "Café verde arábica em sacas de 60 kg"];

export default function Classificar() {
  const [texto, setTexto] = useState("");
  const [cands, setCands] = useState<Candidato[] | null>(null);
  const [fonte, setFonte] = useState("");
  const [escolhido, setEscolhido] = useState<string | null>(null);
  const [fob, setFob] = useState(20);
  const [custo, setCusto] = useState(60);
  const [peso, setPeso] = useState(1);

  async function rodar(t = texto) {
    const r = await fetch("/api/classificar", { method: "POST", body: JSON.stringify({ texto: t }) });
    const j = await r.json();
    setCands(j.candidatos);
    setFonte(j.fonte);
    setEscolhido(null);
  }

  const linha = escolhido ? HTS_POR_CODIGO[escolhido] : null;
  const pilha = escolhido ? pilhaTarifaria({ hts: escolhido }) : null;
  const prod = { id: "novo", empresaId: "", nome: texto, hts: escolhido ?? "", unidade: "unidade" as const, pesoKg: peso, custoBRL: custo, fobUSD: fob, freteUSD: fob * 0.05, seguroUSD: fob * 0.005, lote: 1 };
  const r = linha && pilha ? calcular(prod, linha.base, pilha.adicionalMin, PREMISSAS_PADRAO) : null;

  return (
    <main className="wrap" style={{ padding: "24px 20px 40px" }}>
      <h1 style={{ marginTop: 0, fontSize: 28 }}>Classificar um produto novo</h1>
      <p className="muted" style={{ marginTop: 0 }}>Descreva como você descreveria para um cliente. O Nova Rota propõe até 3 códigos HTSUS com justificativa; você confirma.</p>
      <div className="grid2">
        <section className="card">
          <label>Descrição do produto</label>
          <textarea value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Ex.: sandália feminina de couro com salto" />
          <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
            <button className="btn" onClick={() => rodar()} disabled={!texto.trim()}>Propor códigos</button>
            {EXEMPLOS.map((e) => <button key={e} className="btn sec" onClick={() => { setTexto(e); rodar(e); }}>{e.split(",")[0]}</button>)}
          </div>
          {cands && (
            <div style={{ marginTop: 16 }}>
              {cands.length === 0 && <p className="notice">Nenhum código do catálogo combina. Descreva o material e o uso, ou consulte um despachante.</p>}
              {cands.map((c, i) => (
                <button key={c.codigo} className={`cand ${escolhido === c.codigo ? "on" : ""}`} onClick={() => setEscolhido(c.codigo)}>
                  <b>{i + 1}.</b> <code className="hts">{c.codigo}</code> — {c.descricaoPT} <span className={`badge ${c.confianca === "alta" ? "b-green" : c.confianca === "média" ? "b-amber" : "b-mute"}`}>confiança {c.confianca}</span>
                  <div className="muted" style={{ marginTop: 4 }}>{c.justificativa}</div>
                </button>
              ))}
              {cands.length > 0 && <p className="muted">Proposta gerada por {fonte === "regras+llm" ? "busca no catálogo + modelo de linguagem" : "busca no catálogo HTS"}. Confirme um código e valide com seu despachante.</p>}
            </div>
          )}
        </section>
        <section className="card">
          <h2>{linha ? <>Código confirmado: <code className="hts">{linha.codigo}</code></> : "Confirme um código para ver tarifas e margem"}</h2>
          {linha && pilha && r && (
            <>
              <p className="muted" style={{ marginTop: 0 }}>{linha.descricaoEN}</p>
              <div className="grid3" style={{ gap: 8 }}>
                <div><label>FOB (US$)</label><input type="number" value={fob} onChange={(e) => setFob(Number(e.target.value))} /></div>
                <div><label>Custo (R$)</label><input type="number" value={custo} onChange={(e) => setCusto(Number(e.target.value))} /></div>
                <div><label>Peso (kg)</label><input type="number" value={peso} onChange={(e) => setPeso(Number(e.target.value))} /></div>
              </div>
              <table style={{ marginTop: 10 }}>
                <tbody>
                  <tr><td>Alíquota base</td><td className="num">{descreverAliquota(linha.base)}</td></tr>
                  {pilha.camadas.map((c) => <tr key={c.id}><td>{c.nome}</td><td className="num">{c.status === "aplica" ? `+${fmtPct(c.pct)}` : c.status === "verificar" ? `+${fmtPct(c.pct)} (a verificar)` : c.status}</td></tr>)}
                  <tr><td>Imposto por unidade</td><td className="num">{fmtUSD(r.impostoBase + r.impostoAdicional)}</td></tr>
                  <tr><td><b>Custo posto do comprador</b></td><td className="num"><b>{fmtUSD(r.custoPostoComprador)}</b></td></tr>
                  <tr><td>Sua margem em FOB</td><td className="num">{fmtPct(r.margemExportadorPct)}</td></tr>
                </tbody>
              </table>
            </>
          )}
        </section>
      </div>
    </main>
  );
}
