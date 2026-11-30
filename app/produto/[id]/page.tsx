import { notFound } from "next/navigation";
import { PRODUTO_POR_ID, PRODUTOS } from "@/data/portfolio";
import Simulador from "./Simulador";

export function generateStaticParams() {
  return PRODUTOS.map((p) => ({ id: p.id }));
}

export default function Page({ params }: { params: { id: string } }) {
  if (!PRODUTO_POR_ID[params.id]) notFound();
  return (
    <main className="wrap" style={{ paddingBottom: 40 }}>
      <Simulador id={params.id} />
    </main>
  );
}
