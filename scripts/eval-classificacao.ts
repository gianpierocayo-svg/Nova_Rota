import { classificarPorRegras } from "../lib/classificar";
import { TESTE_CLASSIFICACAO } from "../data/teste-classificacao";

let top1 = 0, top3 = 0;
for (const t of TESTE_CLASSIFICACAO) {
  const c = classificarPorRegras(t.texto, 3).map((x) => x.codigo);
  if (c[0] === t.esperado) top1++;
  if (c.includes(t.esperado)) top3++;
  else console.log(`✕ "${t.texto}" → ${c.join(", ") || "(nada)"} (esperado ${t.esperado})`);
}
const n = TESTE_CLASSIFICACAO.length;
console.log(`\nAcerto top-1: ${top1}/${n} (${Math.round((top1 / n) * 100)}%) · top-3: ${top3}/${n} (${Math.round((top3 / n) * 100)}%)`);
