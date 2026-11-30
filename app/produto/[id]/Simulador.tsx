"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { descreverAliquota } from "@/lib/tarifas";
import { analisar, type Cenario } from "@/lib/decisao";
import { fmtPct, fmtUSD, type Incoterm } from "@/lib/custos";
import { PilhaBarra, segmentosDe } from "@/components/Barras";
import Assistente from "@/components/Assistente";

const STATUS: Record<string, { t: string; c: string }> = {
  aplica: { t: "aplica", c: "b-red" },
  isento: { t: "isento", c: "b-green" },
  verificar: { t: "a verificar", c: "b-blue" },
  nao_vigente: { t: "não vigente na data", c: "b-mute" },
};

export default function Simulador({ id }: { id: string }) {
  const inicial = useMemo(() => analisar(id)!, [id]);
  const [cen, setCen] = useState<Cenario>({
    fobUSD: inicial.p.fobUSD, freteUSD: inicial.p.freteUSD, cambio: inicial.pr.cambio, incoterm: "FOB",
    extraPct: 0, incluirPropostas: false, piorCaso: false,
  });
  const a = useMemo(() => analisar(id, cen)!, [id, cen]);
  const { p, linha, pilha, antes, hoje, absorver } = a;
  const set = <K extends keyof Cenario>(k: K, v: Cenario[K]) => setCen((x) => ({ ...x, [k]: v }));
  const basePct = hoje.valorAduaneiro ? (hoje.impostoBase / hoje.valorAduaneiro) * 100 : 0;
  const segs = [...segmentosDe(pilha, basePct, cen.piorCaso), ...(a.extra > 0 ? [{ nome: "Hipotética", pct: a.extra, tipo: "proposta" as const }] : [])];
  const escala = Math.max(50, Math.ceil((basePct + a.adicionalTotal + 10) / 10) * 10);
  const maxMargem = Math.max(...a.opcoes.map((o) => o.margemPct), 1);

  return (
    <>
      <p className="muted" style={{ margin: "18px 0 4px" }}>{a.empresa.nome}</p>
      <h1 style={{ margin: "0 0 18px", fontSize: 34, letterSpacing: "-.03em" }}>{p.nome}</h1>

      <section className="decisao" aria-labelledby="decisao-t">
        <div className="decisao-cab">
          <h2 id="decisao-t">O que fazer com o seu preço</h2>
          <p className="muted">
            {a.afetado
              ? <>Tarifa de hoje: {fmtPct(hoje.tarifaEfetivaPct)} sobre o FOB. Antes das medidas, o comprador pagava {fmtUSD(antes.custoPostoComprador)} por {p.unidade}. Três caminhos, em FOB:</>
              : <>Este produto não paga tarifa adicional com o cenário atual{pilha.adicionalMax > pilha.adicionalMin ? ", mas há uma camada a verificar" : ""}. O preço pode ficar como está.</>}
          </p>
        </div>
        {a.afetado && (
          <div className="opcoes">
            {a.opcoes.map((o) => (
              <article key={o.id} className={`opcao opcao-${o.id}`}>
                <h3>{o.titulo}</h3>
                <p className="opcao-resumo">{o.resumo}</p>
                <dl>
                  <div><dt>Seu preço FOB</dt><dd>{fmtUSD(o.fobUSD)}</dd></div>
                  <div><dt>Comprador paga</dt><dd>{fmtUSD(o.custoComprador)} <span className={o.aumentoCompradorPct > 0.5 ? "neg" : "muted"}>{o.aumentoCompradorPct > 0.05 ? `+${fmtPct(o.aumentoCompradorPct)}` : "igual a antes"}</span></dd></div>
                  <div><dt>Sua margem</dt><dd className={o.prejuizo ? "neg" : ""}>{o.prejuizo ? "prejuízo" : fmtPct(o.margemPct)}</dd></div>
                </dl>
                <div className="opcao-barra" aria-hidden="true"><i style={{ width: `${Math.max(0, o.margemPct) / maxMargem * 100}%` }} /></div>
                <p className="opcao-lote">Lucro por lote de {p.lote.toLocaleString("pt-BR")}: <b>{fmtUSD(o.lucroLote)}</b></p>
              </article>
            ))}
          </div>
        )}
      </section>

      <div className="grid2">
        <section className="card">
          <h2 style={{ marginBottom: 2 }}>Pilha tarifária</h2>
          <p className="muted" style={{ margin: "0 0 12px" }}>HTSUS <code className="hts">{p.hts}</code>, em % do valor FOB</p>
          <PilhaBarra segmentos={segs} rotulos={false} escala={escala} />
          <label style={{ display: "flex", gap: 8, alignItems: "center", marginTop: 12 }}>
            <input type="checkbox" style={{ width: "auto" }} checked={!!cen.incluirPropostas} onChange={(e) => set("incluirPropostas", e.target.checked)} /> Incluir propostas em consulta pública
          </label>
          {pilha.adicionalMax > pilha.adicionalMin && (
            <label style={{ display: "flex", gap: 8, alignItems: "center" }}>
              <input type="checkbox" style={{ width: "auto" }} checked={!!cen.piorCaso} onChange={(e) => set("piorCaso", e.target.checked)} /> Pior caso (camadas “a verificar” aplicam)
            </label>
          )}
          <details className="detalhes">
            <summary>Ver camadas e fontes</summary>
            <div className="layer">
              <div><b>Alíquota base (General)</b><div className="muted">{linha.descricaoEN}</div>
                <a className="muted" href={pilha.baseFonte} target="_blank" rel="noreferrer">HTS da USITC (conferir)</a></div>
              <div className="num"><b>{descreverAliquota(linha.base)}</b></div>
            </div>
            {pilha.camadas.map((c) => (
              <div className="layer" key={c.id}>
                <div>
                  <b>{c.nome}</b> <span className={`badge ${STATUS[c.status].c}`}>{STATUS[c.status].t}</span>
                  {c.proposta && <span className="badge b-amber" style={{ marginLeft: 6 }}>proposta</span>}
                  <div className="muted">{c.observacao}</div>
                  <div className="muted">
                    Fonte: <a href={c.fonte.url} target="_blank" rel="noreferrer">{c.fonte.nome}</a>.{" "}
                    {c.verificadoEm ? `Verificado em fonte primária em ${new Date(c.verificadoEm + "T12:00:00").toLocaleDateString("pt-BR")}.` : "Pendente de verificação em fonte primária."}
                  </div>
                </div>
                <div className="num"><b>{c.pct ? `+${fmtPct(c.pct)}` : "0%"}</b></div>
              </div>
            ))}
          </details>
        </section>

        <section className="card">
          <h2>Cenário</h2>
          <div className="grid2" style={{ gap: 10 }}>
            <div><label>Preço FOB (US$/{p.unidade})</label><input type="number" step="0.1" value={cen.fobUSD} onChange={(e) => set("fobUSD", Number(e.target.value))} /></div>
            <div><label>Câmbio (R$/US$)</label><input type="number" step="0.05" value={cen.cambio} onChange={(e) => set("cambio", Number(e.target.value))} /></div>
            <div><label>Frete internacional (US$/{p.unidade})</label><input type="number" step="0.1" value={cen.freteUSD} onChange={(e) => set("freteUSD", Number(e.target.value))} /></div>
            <div><label>Incoterm</label>
              <select value={cen.incoterm} onChange={(e) => set("incoterm", e.target.value as Incoterm)}>
                <option value="FOB">FOB (comprador paga a tarifa)</option><option value="CIF">CIF</option><option value="DDP">DDP (exportador paga a tarifa)</option>
              </select></div>
          </div>
          <label>Tarifa extra hipotética: +{cen.extraPct}%</label>
          <input type="range" min={0} max={30} step={2.5} value={cen.extraPct} onChange={(e) => set("extraPct", Number(e.target.value))} />
          <p className="muted">Custo de produção: R$ {p.custoBRL.toLocaleString("pt-BR")} ({fmtUSD(hoje.custoUSD)}) por {p.unidade}. Lote típico: {p.lote.toLocaleString("pt-BR")}.</p>
          <p style={{ margin: "4px 0 0" }}>Sua margem em {cen.incoterm}: <b className={`mono ${hoje.lucroUnitUSD < 0 ? "neg" : ""}`}>{fmtPct(hoje.margemExportadorPct)}</b></p>
          <details className="detalhes">
            <summary>Ver cálculo completo</summary>
            <table style={{ marginTop: 6 }}>
              <tbody>
                <tr><td>Imposto de importação (base + adicional)</td><td className="num">{fmtUSD(hoje.impostoBase + hoje.impostoAdicional)} ({fmtPct(hoje.tarifaEfetivaPct)})</td></tr>
                <tr><td>Taxas aduaneiras (MPF/HMF, suposto)</td><td className="num">{fmtUSD(hoje.taxas)}</td></tr>
                <tr><td>Custo para o comprador</td><td className="num">{fmtUSD(antes.custoPostoComprador)} → <b>{fmtUSD(hoje.custoPostoComprador)}</b></td></tr>
                <tr><td>FOB para manter o custo do comprador</td><td className="num">{fmtUSD(absorver.fobNovo)}</td></tr>
                <tr><td>Lucro por lote: antes → se absorver</td><td className="num">{fmtUSD(antes.lucroUnitUSD * p.lote)} → {fmtUSD((absorver.fobNovo - hoje.custoUSD) * p.lote)}</td></tr>
              </tbody>
            </table>
          </details>
          <div style={{ display: "flex", gap: 8, marginTop: 14, flexWrap: "wrap" }}>
            <Link className="btn" href={`/fatura/${p.id}?fob=${cen.fobUSD}&inc=${cen.incoterm}`}>Gerar rascunho de fatura</Link>
            <Link className="btn sec" href="/">Voltar ao portfólio</Link>
          </div>
        </section>
      </div>
      <p className="notice" style={{ marginTop: 16 }}>
        Premissa a confirmar com despachante: o valor aduaneiro nos EUA é o valor de transação (FOB), sem frete e seguro internacionais.
        Taxas aduaneiras (MPF/HMF) como % editável. Nada aqui é assessoria jurídica.
      </p>
      <Assistente produtoId={p.id} nomeProduto={p.nome} cenario={cen} />
    </>
  );
}
