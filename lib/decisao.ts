import { PRODUTO_POR_ID, EMPRESA_POR_ID } from "@/data/portfolio";
import { HTS_POR_CODIGO } from "@/data/hts";
import { pilhaTarifaria, descreverAliquota } from "./tarifas";
import { calcular, fobParaManterCustoPosto, fmtPct, fmtUSD, PREMISSAS_PADRAO, type Incoterm, type Premissas } from "./custos";

/**
 * Camada de decisão: traduz a pilha tarifária em três caminhos de preço (repassar, dividir, absorver).
 * Tudo aqui é determinístico; o assistente de IA só explica estes números, nunca os calcula.
 */

export interface Cenario {
  fobUSD?: number;
  freteUSD?: number;
  cambio?: number;
  incoterm?: Incoterm;
  extraPct?: number;
  incluirPropostas?: boolean;
  piorCaso?: boolean;
}

export type IdOpcao = "repassar" | "dividir" | "absorver";

export interface Opcao {
  id: IdOpcao;
  titulo: string;
  resumo: string;
  fobUSD: number;
  custoComprador: number;
  aumentoCompradorPct: number; // vs custo posto de antes das tarifas adicionais
  margemPct: number;
  lucroLote: number;
  prejuizo: boolean;
}

export function analisar(produtoId: string, c: Cenario = {}) {
  const p = PRODUTO_POR_ID[produtoId];
  if (!p) return null;
  const linha = HTS_POR_CODIGO[p.hts];
  const pilha = pilhaTarifaria(p, { incluirPropostas: !!c.incluirPropostas });
  const adicionalPilha = c.piorCaso ? pilha.adicionalMax : pilha.adicionalMin;
  const extra = Math.max(0, c.extraPct ?? 0);
  const pr: Premissas = {
    ...PREMISSAS_PADRAO,
    cambio: c.cambio && c.cambio > 0 ? c.cambio : PREMISSAS_PADRAO.cambio,
    incoterm: c.incoterm ?? "FOB",
    fobUSD: c.fobUSD && c.fobUSD > 0 ? c.fobUSD : p.fobUSD,
    freteUSD: c.freteUSD !== undefined && c.freteUSD >= 0 ? c.freteUSD : p.freteUSD,
    adicionalExtraPct: extra,
  };
  const prFOB: Premissas = { ...pr, incoterm: "FOB" };
  const antes = calcular(p, linha.base, 0, { ...pr, adicionalExtraPct: 0 });
  const hoje = calcular(p, linha.base, adicionalPilha, pr);
  const absorver = fobParaManterCustoPosto(p, linha.base, adicionalPilha, pr);
  const adicionalTotal = adicionalPilha + extra;
  const afetado = adicionalTotal > 0;

  const custoAntes = calcular(p, linha.base, 0, { ...prFOB, adicionalExtraPct: 0 }).custoPostoComprador;
  const opcao = (id: IdOpcao, titulo: string, resumo: string, fob: number): Opcao => {
    const r = calcular(p, linha.base, adicionalPilha, { ...prFOB, fobUSD: fob });
    return {
      id, titulo, resumo, fobUSD: fob,
      custoComprador: r.custoPostoComprador,
      aumentoCompradorPct: ((r.custoPostoComprador - custoAntes) / custoAntes) * 100,
      margemPct: r.margemExportadorPct,
      lucroLote: r.lucroUnitUSD * p.lote,
      prejuizo: r.lucroUnitUSD < 0,
    };
  };
  const fobAtual = pr.fobUSD!;
  const opcoes: Opcao[] = afetado
    ? [
        opcao("repassar", "Repassar", "Mantém o seu preço; o comprador paga a tarifa inteira.", fobAtual),
        opcao("dividir", "Dividir", "Você baixa o preço pela metade do impacto; cada lado assume parte.", (fobAtual + absorver.fobNovo) / 2),
        opcao("absorver", "Absorver", "Você baixa o preço até o comprador pagar o mesmo de antes.", absorver.fobNovo),
      ]
    : [];

  return { p, empresa: EMPRESA_POR_ID[p.empresaId], linha, pilha, pr, adicionalPilha, extra, adicionalTotal, afetado, antes, hoje, absorver, opcoes };
}

export type Analise = NonNullable<ReturnType<typeof analisar>>;

const STATUS_TXT: Record<string, string> = { aplica: "aplica", isento: "isento", verificar: "a verificar", nao_vigente: "não vigente" };

/** Contexto enviado ao modelo: só fatos calculados, com fonte. */
export function contextoParaModelo(a: Analise) {
  return {
    produto: a.p.nome,
    empresa: a.empresa.nome,
    htsus: a.p.hts,
    descricao_hts: a.linha.descricaoEN,
    aliquota_base: descreverAliquota(a.linha.base) + " (alíquota General; a conferir no HTS da USITC)",
    camadas: a.pilha.camadas.map((c) => ({
      nome: c.nome, pct: c.pct, status: STATUS_TXT[c.status] ?? c.status, fonte: c.fonte.nome,
      verificado_em_fonte_primaria: c.verificadoEm ?? "não", proposta: !!c.proposta,
    })),
    adicional_considerado_pct: a.adicionalTotal,
    tarifa_hipotetica_extra_pct: a.extra,
    premissas: { fob_usd: a.pr.fobUSD, frete_usd: a.pr.freteUSD, cambio_brl_usd: a.pr.cambio, incoterm: a.pr.incoterm, valor_aduaneiro: "FOB (a confirmar)", taxas_aduaneiras_pct: a.pr.taxasAduaneirasPct },
    custo_producao_usd: +a.hoje.custoUSD.toFixed(2),
    lote: `${a.p.lote} ${a.p.unidade}`,
    custo_para_comprador_antes_usd: +a.antes.custoPostoComprador.toFixed(2),
    custo_para_comprador_hoje_usd: +a.hoje.custoPostoComprador.toFixed(2),
    opcoes_de_preco: a.opcoes.map((o) => ({
      opcao: o.titulo, fob_usd: +o.fobUSD.toFixed(2), comprador_paga_usd: +o.custoComprador.toFixed(2),
      aumento_para_comprador_pct: +o.aumentoCompradorPct.toFixed(1), margem_exportador_pct: +o.margemPct.toFixed(1),
      lucro_por_lote_usd: Math.round(o.lucroLote), prejuizo: o.prejuizo,
    })),
  };
}

const norm = (s: string) => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Respostas determinísticas: usadas sem chave de modelo ou se o provedor falhar. */
export function respostaLocal(pergunta: string, a: Analise): string {
  const q = norm(pergunta);
  const pendentes = a.pilha.camadas.filter((c) => c.status === "verificar" || (c.status === "aplica" && !c.verificadoEm));
  const [rep, div, abs] = a.opcoes;

  if (/despachante|confirm|verific|checar|conferir|document/.test(q)) {
    const itens = [
      `a classificação HTSUS ${a.p.hts}`,
      `a alíquota base (${descreverAliquota(a.linha.base)})`,
      "que o valor aduaneiro é o FOB",
      ...pendentes.map((c) => `a camada "${c.nome}" (${c.status === "verificar" ? "pode não se aplicar a este produto" : "ainda sem conferência em fonte primária"})`),
    ];
    return `Leve ao despachante para confirmar: ${itens.join("; ")}. Depois disso, o rascunho de fatura pode seguir.`;
  }
  if (!a.afetado) {
    return `${a.p.nome} não paga tarifa adicional hoje${pendentes.length ? ", mas há camada a verificar: confira com o despachante" : ""}. Sua margem segue em ${fmtPct(a.hoje.margemExportadorPct)} e o preço pode ficar como está.`;
  }
  if (/por que|porque|tarifa|camada|46|quanto|imposto|pilha/.test(q)) {
    const aplicam = a.pilha.camadas.filter((c) => c.status === "aplica").map((c) => `${c.nome} (+${fmtPct(c.pct)})`);
    return `Sobre ${a.p.nome} incidem a alíquota base de ${descreverAliquota(a.linha.base)} e ${aplicam.join(" e ")}${a.extra ? `, mais ${fmtPct(a.extra)} hipotéticos` : ""}. No total, a tarifa vai a ${fmtPct(a.hoje.tarifaEfetivaPct)} do valor FOB, e o comprador passa a pagar ${fmtUSD(a.hoje.custoPostoComprador)} por ${a.p.unidade} em vez de ${fmtUSD(a.antes.custoPostoComprador)}.`;
  }
  // padrão: a decisão de preço
  const dividirTxt = div.prejuizo ? "dividir já deixa você no prejuízo" : `dividir deixa a margem em ${fmtPct(div.margemPct)} com o comprador pagando ${fmtPct(div.aumentoCompradorPct)} a mais`;
  const absorverTxt = abs.prejuizo ? "absorver tudo dá prejuízo" : `absorver tudo derruba a margem para ${fmtPct(abs.margemPct)}`;
  return `Repassar mantém sua margem em ${fmtPct(rep.margemPct)}, mas o comprador paga ${fmtPct(rep.aumentoCompradorPct)} a mais. ${dividirTxt[0].toUpperCase() + dividirTxt.slice(1)}; ${absorverTxt}. A escolha depende de quanto o seu comprador aguenta de aumento: se ele tem fornecedor alternativo, a divisão é um bom ponto de partida para negociar.`;
}
