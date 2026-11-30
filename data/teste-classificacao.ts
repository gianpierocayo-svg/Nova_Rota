/**
 * Conjunto de teste da classificação: descrições escritas pela equipe como um exportador escreveria,
 * com o código esperado. Tamanho pequeno (n=20) — reportar o resultado tal como sai, sem extrapolar.
 */
export const TESTE_CLASSIFICACAO: { texto: string; esperado: string }[] = [
  { texto: "sapato social masculino de couro legítimo, solado de borracha", esperado: "6403.99.60" },
  { texto: "bota masculina de couro para trabalho", esperado: "6403.99.60" },
  { texto: "mocassim de couro para homem", esperado: "6403.99.60" },
  { texto: "sandália feminina de couro com salto", esperado: "6403.99.90" },
  { texto: "scarpin de couro para mulher", esperado: "6403.99.90" },
  { texto: "camiseta básica 100% algodão, malha penteada", esperado: "6109.10.00" },
  { texto: "regata de algodão de malha", esperado: "6109.10.00" },
  { texto: "camiseta esportiva dry fit de poliéster", esperado: "6109.90.10" },
  { texto: "camisa social masculina de algodão, tecido plano, manga longa com botão", esperado: "6205.20.20" },
  { texto: "mesa de jantar de madeira maciça para 6 lugares", esperado: "9403.60.80" },
  { texto: "aparador de madeira de demolição", esperado: "9403.60.80" },
  { texto: "estante de madeira para sala", esperado: "9403.60.80" },
  { texto: "escrivaninha de madeira para home office com gaveteiro", esperado: "9403.30.80" },
  { texto: "café especial arábica torrado em grão, pacote 1 kg", esperado: "0901.21.00" },
  { texto: "café verde cru em sacas de 60 kg", esperado: "0901.11.00" },
  { texto: "café torrado e moído descafeinado", esperado: "0901.22.00" },
  { texto: "mel orgânico silvestre de abelhas nativas", esperado: "0409.00.00" },
  { texto: "manga tommy fresca para exportação", esperado: "0804.50.40" },
  { texto: "suco de laranja concentrado congelado (FCOJ)", esperado: "2009.11.00" },
  { texto: "pote de mel de abelha 500 g", esperado: "0409.00.00" },
];
