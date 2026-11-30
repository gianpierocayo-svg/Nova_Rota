import type { Aliquota, Produto } from "./types";

/**
 * Modelo de custo posto e margem (funções puras).
 * SUPOSTOS (conferir com despachante):
 *  - valor aduaneiro = valor de transação FOB (exclui frete e seguro internacionais);
 *  - taxas aduaneiras dos EUA (MPF + HMF) como % editável do valor aduaneiro.
 */

export type Incoterm = "FOB" | "CIF" | "DDP";

export interface Premissas {
  cambio: number; // BRL por USD
  taxasAduaneirasPct: number; // MPF + HMF (suposto)
  incoterm: Incoterm;
  fobUSD?: number; // sobrescreve o FOB do produto
  freteUSD?: number;
  adicionalExtraPct?: number; // cenário: tarifa extra hipotética
}

export const PREMISSAS_PADRAO: Premissas = { cambio: 5.4, taxasAduaneirasPct: 0.47, incoterm: "FOB" };

export interface ResultadoCusto {
  custoUSD: number;
  fobUSD: number;
  freteUSD: number;
  seguroUSD: number;
  valorAduaneiro: number;
  impostoBase: number;
  impostoAdicional: number;
  taxas: number;
  tarifaEfetivaPct: number; // (imposto base + adicional) / valor aduaneiro
  custoPostoComprador: number; // landed cost por unidade
  margemExportadorPct: number;
  lucroUnitUSD: number;
}

export function impostoBase(base: Aliquota, valorAduaneiro: number, p: Pick<Produto, "pesoKg" | "litros">): number {
  if (base.tipo === "livre") return 0;
  if (base.tipo === "ad_valorem") return (valorAduaneiro * base.pct) / 100;
  const qtd = base.por === "kg" ? p.pesoKg : p.litros ?? 0;
  return base.valorUSD * qtd;
}

export function calcular(p: Produto, base: Aliquota, adicionalPct: number, pr: Premissas = PREMISSAS_PADRAO): ResultadoCusto {
  const fob = pr.fobUSD ?? p.fobUSD;
  const frete = pr.freteUSD ?? p.freteUSD;
  const seguro = p.seguroUSD;
  const custoUSD = p.custoBRL / pr.cambio;
  const valorAduaneiro = fob;
  const ib = impostoBase(base, valorAduaneiro, p);
  const adicional = ((adicionalPct + (pr.adicionalExtraPct ?? 0)) * valorAduaneiro) / 100;
  const taxas = (valorAduaneiro * pr.taxasAduaneirasPct) / 100;
  const custoPosto = fob + frete + seguro + ib + adicional + taxas;

  // Quem paga o quê, por Incoterm (preço cobrado do comprador sobe com o que o exportador assume)
  let receita: number;
  let custoExportador: number;
  if (pr.incoterm === "FOB") {
    receita = fob;
    custoExportador = custoUSD;
  } else if (pr.incoterm === "CIF") {
    receita = fob + frete + seguro;
    custoExportador = custoUSD + frete + seguro;
  } else {
    // DDP: preço "entregue" combinado antes das tarifas adicionais (FOB + frete + seguro + imposto base + taxas);
    // o exportador paga o imposto na entrada, então absorve todo o adicional.
    receita = fob + frete + seguro + ib + taxas;
    custoExportador = custoUSD + frete + seguro + ib + adicional + taxas;
  }
  const lucro = receita - custoExportador;
  return {
    custoUSD,
    fobUSD: fob,
    freteUSD: frete,
    seguroUSD: seguro,
    valorAduaneiro,
    impostoBase: ib,
    impostoAdicional: adicional,
    taxas,
    tarifaEfetivaPct: ((ib + adicional) / valorAduaneiro) * 100,
    custoPostoComprador: custoPosto,
    margemExportadorPct: (lucro / receita) * 100,
    lucroUnitUSD: lucro,
  };
}

/**
 * FOB máximo que mantém o custo posto do comprador igual ao de antes das tarifas adicionais
 * (o exportador "absorve" a tarifa para não perder o pedido). Resolve:
 *   fob' * (1 + adv + taxas) + especifico + frete + seguro = custoPostoAntes
 */
export function fobParaManterCustoPosto(p: Produto, base: Aliquota, adicionalPct: number, pr: Premissas = PREMISSAS_PADRAO) {
  const antes = calcular(p, base, 0, { ...pr, adicionalExtraPct: 0, incoterm: "FOB" }).custoPostoComprador;
  const frete = pr.freteUSD ?? p.freteUSD;
  const advBase = base.tipo === "ad_valorem" ? base.pct : 0;
  const especifico = base.tipo === "especifica" ? impostoBase(base, 0, p) : 0;
  const adv = (advBase + adicionalPct + (pr.adicionalExtraPct ?? 0) + pr.taxasAduaneirasPct) / 100;
  const fobNovo = (antes - frete - p.seguroUSD - especifico) / (1 + adv);
  const custoUSD = p.custoBRL / pr.cambio;
  return {
    fobNovo,
    descontoPct: ((p.fobUSD - fobNovo) / p.fobUSD) * 100,
    margemPct: ((fobNovo - custoUSD) / fobNovo) * 100,
    prejuizo: fobNovo < custoUSD,
  };
}

export const fmtUSD = (v: number) => `US$ ${v.toLocaleString("pt-BR", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
export const fmtPct = (v: number) => `${v.toLocaleString("pt-BR", { maximumFractionDigits: 1 })}%`;
