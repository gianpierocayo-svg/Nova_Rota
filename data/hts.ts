import type { LinhaHTS } from "@/lib/types";

/**
 * Catálogo HTSUS curado para o MVP (subconjunto do Harmonized Tariff Schedule da USITC).
 * As alíquotas "General" (MFN) DEVEM ser conferidas em https://hts.usitc.gov antes de uso real.
 * Em produção, este arquivo é substituído pelo download completo do HTS (JSON/CSV oficial).
 */
export const HTS_FONTE = "https://hts.usitc.gov/";
export const HTS_CONFERIDO_EM: string | null = null; // preencher após conferência manual

export const HTS: LinhaHTS[] = [
  { codigo: "6403.99.60", capitulo: "64", base: { tipo: "ad_valorem", pct: 8.5 },
    descricaoEN: "Footwear, outer soles of rubber/plastics/leather, uppers of leather, for men, youths and boys, other",
    descricaoPT: "Calçado com parte superior de couro, masculino (outros)",
    palavras: ["sapato", "calçado", "couro", "masculino", "social", "homem", "bota", "mocassim"] },
  { codigo: "6403.99.90", capitulo: "64", base: { tipo: "ad_valorem", pct: 10 },
    descricaoEN: "Footwear, uppers of leather, other (for women and others), valued over $2.50/pair",
    descricaoPT: "Calçado com parte superior de couro, feminino/outros",
    palavras: ["sapato", "calçado", "couro", "feminino", "mulher", "sandália", "scarpin", "sapatilha"] },
  { codigo: "6109.10.00", capitulo: "61", base: { tipo: "ad_valorem", pct: 16.5 },
    descricaoEN: "T-shirts, singlets, tank tops and similar garments, knitted or crocheted, of cotton",
    descricaoPT: "Camisetas e regatas de malha, de algodão",
    palavras: ["camiseta", "camisa", "malha", "algodão", "regata", "t-shirt", "blusa"] },
  { codigo: "6109.90.10", capitulo: "61", base: { tipo: "ad_valorem", pct: 32 },
    descricaoEN: "T-shirts and similar garments, knitted or crocheted, of man-made fibers",
    descricaoPT: "Camisetas de malha, de fibras sintéticas ou artificiais",
    palavras: ["camiseta", "malha", "poliéster", "sintético", "dry fit", "esportiva", "regata"] },
  { codigo: "6205.20.20", capitulo: "62", base: { tipo: "ad_valorem", pct: 19.7 },
    descricaoEN: "Men's or boys' shirts of cotton, not knitted, other",
    descricaoPT: "Camisas masculinas de algodão (tecido plano, não malha)",
    palavras: ["camisa", "algodão", "masculina", "social", "tecido", "botão", "manga"] },
  { codigo: "9403.60.80", capitulo: "94", base: { tipo: "livre" },
    descricaoEN: "Other wooden furniture, other",
    descricaoPT: "Outros móveis de madeira (ex.: mesas, aparadores, estantes)",
    palavras: ["móvel", "móveis", "madeira", "mesa", "jantar", "aparador", "estante", "rack", "maciça"] },
  { codigo: "9403.30.80", capitulo: "94", base: { tipo: "livre" },
    descricaoEN: "Wooden furniture of a kind used in offices, other",
    descricaoPT: "Móveis de madeira para escritório",
    palavras: ["móvel", "madeira", "escritório", "escrivaninha", "mesa", "gaveteiro", "home office"] },
  { codigo: "0901.21.00", capitulo: "09", base: { tipo: "livre" },
    descricaoEN: "Coffee, roasted, not decaffeinated",
    descricaoPT: "Café torrado, não descafeinado",
    palavras: ["café", "torrado", "grão", "moído", "especial", "arábica"] },
  { codigo: "0901.11.00", capitulo: "09", base: { tipo: "livre" },
    descricaoEN: "Coffee, not roasted, not decaffeinated",
    descricaoPT: "Café verde (cru), não descafeinado",
    palavras: ["café", "verde", "cru", "grão", "saca", "arábica", "conilon"] },
  { codigo: "0901.22.00", capitulo: "09", base: { tipo: "livre" },
    descricaoEN: "Coffee, roasted, decaffeinated",
    descricaoPT: "Café torrado, descafeinado",
    palavras: ["café", "torrado", "descafeinado"] },
  { codigo: "0409.00.00", capitulo: "04", base: { tipo: "especifica", valorUSD: 0.019, por: "kg" },
    descricaoEN: "Natural honey",
    descricaoPT: "Mel natural",
    palavras: ["mel", "abelha", "orgânico", "silvestre", "apícola"] },
  { codigo: "0804.50.40", capitulo: "08", base: { tipo: "especifica", valorUSD: 0.066, por: "kg" },
    descricaoEN: "Guavas, mangoes and mangosteens: mangoes, fresh",
    descricaoPT: "Mangas frescas",
    palavras: ["manga", "fruta", "fresca", "tommy", "palmer"] },
  { codigo: "2009.11.00", capitulo: "20", base: { tipo: "especifica", valorUSD: 0.0785, por: "litro" },
    descricaoEN: "Orange juice, frozen",
    descricaoPT: "Suco de laranja congelado",
    palavras: ["suco", "laranja", "congelado", "concentrado", "fcoj"] },
];

export const HTS_POR_CODIGO = Object.fromEntries(HTS.map((h) => [h.codigo, h])) as Record<string, LinhaHTS>;
