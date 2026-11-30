import type { Medida } from "@/lib/types";

/**
 * Camadas tarifárias adicionais dos EUA sobre produtos do Brasil, versionadas como DADOS.
 * Cada camada guarda alíquota, vigência, fonte e data de verificação.
 * verificadoEm = null → informado por fonte secundária; conferir na fonte primária antes de afirmar.
 * Status por prefixo HTS (sem pontos); o prefixo mais longo vence; padrão = "aplica".
 */
export const MEDIDAS: Medida[] = [
  {
    id: "s301-brasil",
    nome: "Seção 301 — Brasil (25%)",
    tipo: "adicional_pct",
    pct: 25,
    codigoCapitulo99: "9903.05.01",
    vigenciaDesde: "2026-07-22T04:01:00Z", // 12:01 a.m. ET
    fonte: { nome: "USTR — Notice of Action (Federal Register 2026-14654)", url: "https://www.federalregister.gov/d/2026-14654" },
    verificadoEm: "2026-11-30",
    observacao:
      "Adicional sobre a alíquota da subposição, exceto isenções dos Anexos I/II e bens sujeitos à Seção 232. Cargas em trânsito marítimo antes de 22/07 com entrada até 29/07 não pagam (9903.05.02).",
    status: {
      "0901": "isento", // café e certos produtos de café
      "200911": "isento", // suco de laranja
      "080450": "isento", // manga (Anexo — conferir subposição exata)
      "0409": "verificar",
    },
    condicoes: { organicoIsento: true }, // mel orgânico incluído nas isenções da ação final (conferir anexo)
  },
  {
    id: "s301-flip",
    nome: "Seção 301 — trabalho forçado (12,5%)",
    tipo: "adicional_pct",
    pct: 12.5,
    vigenciaDesde: "2026-07-24T04:01:00Z",
    fonte: { nome: "MDIC — alcance das medidas tarifárias (Agência Gov, 24/07/2026)", url: "https://agenciagov.ebc.com.br/noticias/202607/alcance-das-medidas-tarifarias-dos-estados-unidos-sobre-exportacoes-brasileiras" },
    verificadoEm: null,
    observacao:
      "Medida aplicada a 60 economias. Segundo o MDIC, acumula com os 25% (37,5%) em calçados, máquinas, móveis, madeira e confecções. Subposição do Capítulo 99 e anexo de isenções: PENDENTES de conferência no Federal Register.",
    status: {
      "0901": "isento", // MDIC: café segue fora das sobretaxas
      "200911": "isento", // MDIC: suco de laranja segue fora
      "0804": "verificar",
      "0409": "verificar",
    },
  },
  {
    id: "proposta-2026-11-25",
    nome: "Proposta USTR de 25/11/2026 (+10% aeronaves; açúcar fora da cota)",
    tipo: "adicional_pct",
    pct: 10,
    vigenciaDesde: "2027-01-31T00:00:00Z",
    proposta: true,
    fonte: { nome: "Imprensa (O Tempo), consulta pública aberta em 27/11", url: "https://www.federalregister.gov/" },
    verificadoEm: null,
    observacao: "Em consulta pública; audiência prevista para janeiro de 2027. Usada para simular o efeito no portfólio.",
    status: { "": "isento", "88": "aplica" },
  },
];
