import type { Empresa, Produto } from "@/lib/types";

/** Portfólio 100% SINTÉTICO (empresas fictícias, CNPJs inválidos de propósito). */
export const EMPRESAS: Empresa[] = [
  { id: "franca", nome: "Calçados & Confecções Franca (fictícia)", cidade: "Franca, SP", cnpj: "00.000.000/0001-01", setor: "Calçados e vestuário" },
  { id: "serra", nome: "Móveis Serra Gaúcha (fictícia)", cidade: "Bento Gonçalves, RS", cnpj: "00.000.000/0001-02", setor: "Móveis de madeira" },
  { id: "mantiqueira", nome: "Sabores da Mantiqueira (fictícia)", cidade: "Carmo de Minas, MG", cnpj: "00.000.000/0001-03", setor: "Alimentos" },
];

export const PRODUTOS: Produto[] = [
  { id: "sapato-social", empresaId: "franca", nome: "Sapato social masculino de couro", hts: "6403.99.60", unidade: "par", pesoKg: 1.1, custoBRL: 135, fobUSD: 38, freteUSD: 1.6, seguroUSD: 0.2, lote: 2400 },
  { id: "sandalia-couro", empresaId: "franca", nome: "Sandália feminina de couro", hts: "6403.99.90", unidade: "par", pesoKg: 0.6, custoBRL: 92, fobUSD: 26, freteUSD: 0.9, seguroUSD: 0.15, lote: 3000 },
  { id: "camiseta-algodao", empresaId: "franca", nome: "Camiseta de malha 100% algodão", hts: "6109.10.00", unidade: "unidade", pesoKg: 0.2, custoBRL: 24, fobUSD: 7.2, freteUSD: 0.25, seguroUSD: 0.04, lote: 10000 },
  { id: "mesa-jantar", empresaId: "serra", nome: "Mesa de jantar de madeira maciça", hts: "9403.60.80", unidade: "unidade", pesoKg: 45, custoBRL: 1450, fobUSD: 420, freteUSD: 38, seguroUSD: 2.1, lote: 120 },
  { id: "escrivaninha", empresaId: "serra", nome: "Escrivaninha de madeira para home office", hts: "9403.30.80", unidade: "unidade", pesoKg: 28, custoBRL: 690, fobUSD: 205, freteUSD: 24, seguroUSD: 1.1, lote: 200 },
  { id: "cafe-torrado", empresaId: "mantiqueira", nome: "Café especial torrado em grão (1 kg)", hts: "0901.21.00", unidade: "kg", pesoKg: 1, custoBRL: 42, fobUSD: 12.5, freteUSD: 0.35, seguroUSD: 0.06, lote: 4000 },
  { id: "mel-organico", empresaId: "mantiqueira", nome: "Mel orgânico silvestre (pote 500 g)", hts: "0409.00.00", organico: true, unidade: "unidade", pesoKg: 0.5, custoBRL: 21, fobUSD: 6.8, freteUSD: 0.22, seguroUSD: 0.03, lote: 6000 },
];

export const PRODUTO_POR_ID = Object.fromEntries(PRODUTOS.map((p) => [p.id, p])) as Record<string, Produto>;
export const EMPRESA_POR_ID = Object.fromEntries(EMPRESAS.map((e) => [e.id, e])) as Record<string, Empresa>;
