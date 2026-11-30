// Tipos centrais do Nova Rota. Princípio: o modelo propõe, as regras calculam, a pessoa confirma.

export type Aliquota =
  | { tipo: "livre" }
  | { tipo: "ad_valorem"; pct: number }
  | { tipo: "especifica"; valorUSD: number; por: "kg" | "litro" };

export interface LinhaHTS {
  codigo: string; // HTSUS 8 dígitos, ex.: "6403.99.60"
  descricaoEN: string;
  descricaoPT: string;
  palavras: string[]; // termos que um exportador usaria
  base: Aliquota; // "General" (MFN) — conferir no HTS da USITC
  capitulo: string; // 2 dígitos
}

export type StatusCamada = "aplica" | "isento" | "verificar";

export interface Medida {
  id: string;
  nome: string;
  tipo: "adicional_pct";
  pct: number;
  codigoCapitulo99?: string; // ex.: "9903.05.01"
  vigenciaDesde: string; // ISO
  fonte: { nome: string; url: string };
  verificadoEm: string | null; // null = pendente de verificação em fonte primária
  observacao: string;
  /** Status por prefixo HTS (o prefixo mais longo vence). Padrão = "aplica". */
  status: Record<string, StatusCamada>;
  condicoes?: { organicoIsento?: boolean };
  proposta?: boolean; // ainda não vigente (consulta pública)
}

export interface Produto {
  id: string;
  empresaId: string;
  nome: string;
  hts: string;
  organico?: boolean;
  unidade: "par" | "unidade" | "kg";
  pesoKg: number; // por unidade
  litros?: number;
  custoBRL: number; // custo unitário de produção
  fobUSD: number; // preço FOB unitário praticado
  freteUSD: number; // frete internacional por unidade (suposto)
  seguroUSD: number; // seguro por unidade (suposto)
  lote: number; // unidades por embarque típico
}

export interface Empresa {
  id: string;
  nome: string;
  cidade: string;
  cnpj: string; // sintético
  setor: string;
}
