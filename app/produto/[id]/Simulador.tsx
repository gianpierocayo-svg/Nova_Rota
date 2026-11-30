"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { PRODUTO_POR_ID, EMPRESA_POR_ID } from "@/data/portfolio";
import { HTS_POR_CODIGO } from "@/data/hts";
import { pilhaTarifaria, descreverAliquota } from "@/lib/tarifas";
import { PilhaBarra, segmentosDe } from "@/components/Barras";
import { calcular, fobParaManterCustoPosto, fmtPct, fmtUSD, PREMISSAS_PADRAO, type Incoterm, type Premissas } from "@/lib/custos";

const STATUS: Record<string, { t: string; c: string }> = {
  aplica: { t: "aplica", c: "b-red" },
  isento: { t: "isento", c: "b-green" },
  verificar: { t: "a verificar", c: "b-blue" },
  nao_vigente: { t: "não vigente na data", c: "b-mute" },
};

export default function Simulador({ id }: { id: string }) {
  const p = PRODUTO_POR_ID[id];
  const linha = HTS_POR_CODIGO[p.hts];
  const [pr, setPr] = useState<Premissas>({ ...PREMISSAS_PADRAO, fobUSD: p.fobUSD, freteUSD: p.freteUSD, adicionalExtraPct: 0 });
  const [proposta, setProposta] = useState(false);
  const [pior, setPior] = useState(false);

  const pilha = useMemo(() => pilhaTarifaria(p, { incluirPropostas: proposta }), [p, proposta]);
  const adicional = pior ? pilha.adicionalMax : pilha.adicionalMin;
  const antes = calcular(p, linha.base, 0, { ...pr, adicionalExtraPct: 0 });
  const hoje = calcular(p, linha.base, adicional, pr);
  const absorver = fobParaManterCustoPosto({ ...p, fobUSD: pr.fobUSD ?? p.fobUSD }, linha.base, adicional, pr);
  const set = <K extends keyof Premissas>(k: K, v: Premissas[K]) => setPr((x) => ({ ...x, [k]: v }));

  return (
    <>
      <p className="muted" style={{ margin: "18px 0 4px" }}>{EMPRESA_POR_ID[p.empresaId].nome}</p>
      <h1 style={{ margin: "0 0 18px", fontSize: 34, letterSpacing: "-.03em" }}>{p.nome}</h1>
      <div className="grid2">
        <section className="card">
          <h2 style={{ marginBottom: 2 }}>Pilha tarifária</h2>
          <p className="muted" style={{ margin: "0 0 12px" }}>HTSUS <code className="hts">{p.hts}</code>, em % do valor FOB</p>
          <PilhaBarra segmentos={[...segmentosDe(pilha, hoje.valorAduaneiro ? (hoje.impostoBase / hoje.valorAduaneiro) * 100 : 0, pior), ...((pr.adicionalExtraPct ?? 0) > 0 ? [{ nome: "Hipotética", pct: pr.adicionalExtraPct ?? 0, tipo: "proposta" as const }] : [])]} rotulos={false} escala={Math.max(50, Math.ceil((adicional + (pr.adicionalExtraPct ?? 0) + 10) / 10) * 10)} />
          <div className="layer">
            <div><b>Alíquota base (General)</b><div className="muted">{linha.descricaoEN}</div>
              <a className="muted" href={pilha.baseFonte} target="_blank" rel="noreferrer">HTS — USITC (conferir)</a></div>
            <div className="num"><b>{descreverAliquota(linha.base)}</b></div>
          </div>
          {pilha.camadas.map((c) => (
            <div className="layer" key={c.id}>
              <div>
                <b>{c.nome}</b> <span className={`badge ${STATUS[c.status].c}`}>{STATUS[c.status].t}</span>
                {c.proposta && <span className="badge b-amber" style={{ marginLeft: 6 }}>proposta</span>}
                <div className="muted">{c.observacao}</div>
                <div className="muted">
                  Fonte: <a href={c.fonte.url} target="_blank" rel="noreferrer">{c.fonte.nome}</a> ·{" "}
                  {c.verificadoEm ? `verificado em fonte primária em ${new Date(c.verificadoEm + "T12:00:00").toLocaleDateString("pt-BR")}` : "pendente de verificação em fonte primária"}
                </div>
              </div>
              <div className="num"><b>{c.pct ? `+${fmtPct(c.pct)}` : "0%"}</b></div>
            </div>
          ))}
          <div className="layer"><b>Adicional considerado</b><b className="num">+{fmtPct(adicional + (pr.adicionalExtraPct ?? 0))}</b></div>
          <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <input type="checkbox" style={{ width: "auto" }} checked={proposta} onChange={(e) => setProposta(e.target.checked)} /> Incluir propostas em consulta pública
          </label>
          {pilha.adicionalMax > pilha.adicionalMin && (
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" style={{ width: "auto" }} checked={pior} onChange={(e) => setPior(e.target.checked)} /> Pior caso (camadas “a verificar” aplicam)
            </label>
          )}
        </section>

        <section className="card">
          <h2>Cenário</h2>
          <div className="grid2" style={{ gap: 10 }}>
            <div><label>Preço FOB (US$/{p.unidade})</label><input type="number" step="0.1" value={pr.fobUSD} onChange={(e) => set("fobUSD", Number(e.target.value))} /></div>
            <div><label>Câmbio (R$/US$)</label><input type="number" step="0.05" value={pr.cambio} onChange={(e) => set("cambio", Number(e.target.value))} /></div>
            <div><label>Frete internacional (US$/{p.unidade})</label><input type="number" step="0.1" value={pr.freteUSD} onChange={(e) => set("freteUSD", Number(e.target.value))} /></div>
            <div><label>Incoterm</label>
              <select value={pr.incoterm} onChange={(e) => set("incoterm", e.target.value as Incoterm)}>
                <option value="FOB">FOB (comprador paga a tarifa)</option><option value="CIF">CIF</option><option value="DDP">DDP (exportador paga a tarifa)</option>
              </select></div>
          </div>
          <label>Tarifa extra hipotética: +{pr.adicionalExtraPct}%</label>
          <input type="range" min={0} max={30} step={2.5} value={pr.adicionalExtraPct} onChange={(e) => set("adicionalExtraPct", Number(e.target.value))} />
          <p className="muted">Custo de produção: R$ {p.custoBRL.toLocaleString("pt-BR")} ({fmtUSD(hoje.custoUSD)}) · lote típico: {p.lote.toLocaleString("pt-BR")} {p.unidade}(s)</p>

          <table style={{ marginTop: 6 }}>
            <tbody>
              <tr><td>Imposto de importação (base + adicional)</td><td className="num">{fmtUSD(hoje.impostoBase + hoje.impostoAdicional)} ({fmtPct(hoje.tarifaEfetivaPct)})</td></tr>
              <tr><td>Custo posto do comprador</td><td className="num">{fmtUSD(antes.custoPostoComprador)} → <b>{fmtUSD(hoje.custoPostoComprador)}</b></td></tr>
              <tr><td>Margem do exportador ({pr.incoterm})</td><td className="num"><b style={{ color: hoje.lucroUnitUSD < 0 ? "var(--red)" : undefined }}>{fmtPct(hoje.margemExportadorPct)}</b></td></tr>
              <tr><td>FOB para manter o custo posto de antes</td><td className="num">{fmtUSD(absorver.fobNovo)} (−{fmtPct(absorver.descontoPct)})</td></tr>
              <tr><td>Margem se absorver a tarifa</td><td className="num"><b style={{ color: absorver.prejuizo ? "var(--red)" : adicional + (pr.adicionalExtraPct ?? 0) > 0 ? "var(--amber)" : undefined }}>{absorver.prejuizo ? "prejuízo" : fmtPct(absorver.margemPct)}</b></td></tr>
              <tr><td>Lucro por lote: antes → se absorver</td><td className="num">{fmtUSD(antes.lucroUnitUSD * p.lote)} → {fmtUSD((absorver.fobNovo - hoje.custoUSD) * p.lote)}</td></tr>
            </tbody>
          </table>
          <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
            <Link className="btn" href={`/fatura/${p.id}?fob=${pr.fobUSD}&inc=${pr.incoterm}`}>Gerar rascunho de fatura</Link>
            <Link className="btn sec" href="/">Voltar ao portfólio</Link>
          </div>
        </section>
      </div>
      <p className="notice" style={{ marginTop: 16 }}>
        Premissa a confirmar com despachante: o valor aduaneiro nos EUA é o valor de transação (FOB), sem frete e seguro internacionais.
        Taxas aduaneiras (MPF/HMF) como % editável. Nada aqui é assessoria jurídica.
      </p>
    </>
  );
}
