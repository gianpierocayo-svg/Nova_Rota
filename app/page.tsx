import Link from "next/link";
import { PRODUTOS, EMPRESA_POR_ID, EMPRESAS } from "@/data/portfolio";
import { HTS_POR_CODIGO } from "@/data/hts";
import { pilhaTarifaria, descreverAliquota } from "@/lib/tarifas";
import { calcular, fobParaManterCustoPosto, fmtPct, fmtUSD } from "@/lib/custos";
import { PilhaBarra, MargemBarra, segmentosDe } from "@/components/Barras";

export const dynamic = "force-dynamic";

export default function Portfolio() {
  const agora = new Date();
  const linhas = PRODUTOS.map((p) => {
    const base = HTS_POR_CODIGO[p.hts].base;
    const pilha = pilhaTarifaria(p, { data: agora });
    const antes = calcular(p, base, 0);
    const hoje = calcular(p, base, pilha.adicionalMin);
    const hojeMax = calcular(p, base, pilha.adicionalMax);
    const absorver = fobParaManterCustoPosto(p, base, pilha.adicionalMin);
    const impactoLote = (antes.lucroUnitUSD - (absorver.fobNovo - antes.custoUSD)) * p.lote;
    return { p, base, pilha, antes, hoje, hojeMax, absorver, impactoLote };
  });
  const afetados = linhas.filter((l) => l.pilha.adicionalMin > 0).length;
  const aVerificar = linhas.filter((l) => l.pilha.adicionalMax > l.pilha.adicionalMin).length;
  const emRisco = linhas.reduce((s, l) => s + (l.pilha.adicionalMin > 0 ? l.impactoLote : 0), 0);

  const vitrine = linhas[0];
  const basePct = (l: (typeof linhas)[number]) => (l.hoje.valorAduaneiro ? (l.hoje.impostoBase / l.hoje.valorAduaneiro) * 100 : 0);
  const segsVitrine = segmentosDe(vitrine.pilha, basePct(vitrine));
  const totalVitrine = segsVitrine.filter((x) => x.tipo !== "verificar").reduce((t, x) => t + x.pct, 0);

  return (
    <main className="wrap">
      <section className="hero">
        <h1>Seu comprador nos EUA paga até 37,5% a mais desde julho. Quem absorve?</h1>
        <p>
          O Nova Rota mostra, produto a produto, cada camada de tarifa com fonte e data, quanto o comprador passa a pagar e
          quanto de margem a sua empresa perde se segurar o preço. Antes de fechar o pedido.
        </p>
      </section>

      <section className="vitrine" aria-labelledby="vitrine-t">
        <div className="vitrine-cab">
          <div>
            <h2 id="vitrine-t">Tarifa sobre um par de {vitrine.p.nome.toLowerCase()}, hoje</h2>
            <span className="muted">HTSUS <code className="hts">{vitrine.p.hts}</code> · {EMPRESA_POR_ID[vitrine.p.empresaId].nome}</span>
          </div>
          <div className="vitrine-total">{fmtPct(totalVitrine)}<small>do valor FOB</small></div>
        </div>
        <PilhaBarra segmentos={segsVitrine} />
        <p className="muted" style={{ margin: "8px 0 0" }}>
          Era {fmtPct(basePct(vitrine))} até 21/07/2026. Cada bloco tem fonte no simulador.{" "}
          <Link href={`/produto/${vitrine.p.id}`}>Abrir o simulador deste produto</Link>
        </p>
      </section>

      <p className="resumo">
        No portfólio demo, <b>{afetados} de {linhas.length}</b> produtos pagam tarifa adicional hoje. Para manter o preço ao
        comprador, as três empresas deixariam de ganhar <b>{fmtUSD(emRisco)}</b> por lote.
        {aVerificar > 0 && <> Em <b>{aVerificar}</b> produto há uma camada ainda a verificar; mostramos a faixa em vez de chutar.</>}
      </p>

      <div className="card scroll">
        <div className="secao-cab">
          <h2>Portfólio de {EMPRESAS.length} pequenas exportadoras (fictícias)</h2>
          <div className="legenda"><span><i style={{ background: "var(--lima)" }} />margem que fica</span><span><i style={{ background: "repeating-linear-gradient(135deg,#FCA5A5 0 3px,#FEE2E2 3px 6px)" }} />margem perdida se absorver a tarifa</span></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>Produto</th><th>HTSUS</th><th>Tarifa hoje</th>
              <th className="num">Custo para o comprador</th><th>Margem do exportador</th><th></th>
            </tr>
          </thead>
          <tbody>
            {linhas.map((l) => {
              const { p, pilha, antes, hoje, absorver } = l;
              const afetado = pilha.adicionalMin > 0;
              return (
                <tr key={p.id}>
                  <td><b>{p.nome}</b><br /><span className="muted">{EMPRESA_POR_ID[p.empresaId].nome}</span></td>
                  <td><code className="hts">{p.hts}</code></td>
                  <td style={{ minWidth: 150 }}>
                    <PilhaBarra segmentos={segmentosDe(pilha, basePct(l))} compacta />
                    <div className="margem-txt">
                      {descreverAliquota(l.base)}
                      {pilha.adicionalMax > pilha.adicionalMin ? <> + {fmtPct(pilha.adicionalMin)} a {fmtPct(pilha.adicionalMax)}</> : pilha.adicionalMin > 0 ? <> + {fmtPct(pilha.adicionalMin)}</> : <span className="muted"> · isento</span>}
                    </div>
                  </td>
                  <td className="num">{fmtUSD(antes.custoPostoComprador)} → <b>{fmtUSD(hoje.custoPostoComprador)}</b></td>
                  <td><MargemBarra antes={antes.margemExportadorPct} depois={afetado ? absorver.margemPct : null} prejuizo={absorver.prejuizo} /></td>
                  <td><Link className="btn sec" href={`/produto/${p.id}`}>Simular</Link></td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="muted" style={{ marginTop: 10, maxWidth: "80ch" }}>
          Margem perdida = quanto cai a margem se a empresa baixar o FOB até o comprador voltar a pagar o mesmo de antes das
          tarifas adicionais. Premissas: câmbio R$ 5,40/US$, taxas aduaneiras 0,47%, valor aduaneiro = FOB. Alíquotas base a conferir no HTS da USITC.
        </p>
      </div>
    </main>
  );
}
