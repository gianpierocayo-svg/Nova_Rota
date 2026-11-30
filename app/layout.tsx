import "@fontsource/archivo/500.css";
import "@fontsource/archivo/600.css";
import "@fontsource/archivo/700.css";
import "@fontsource/archivo/800.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "@fontsource/ibm-plex-mono/600.css";
import "./globals.css";
import { Logo } from "@/components/Logo";
import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nova Rota — copiloto de exportação Brasil→EUA",
  description: "Quanto de tarifa seu comprador nos EUA vai pagar, quanto de margem sobra e o que muda quando a regra muda.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>
        <header className="top">
          <div className="wrap">
            <Link href="/" className="logo" aria-label="Nova Rota — início"><Logo /></Link>
            <nav>
              <Link href="/">Portfólio</Link>
              <Link href="/classificar">Classificar produto</Link>
              <Link href="/vigilancia">Vigilância</Link>
              <Link href="/sobre">Sobre</Link>
            </nav>
          </div>
        </header>
        {children}
        <footer className="wrap foot">
          Nova Rota gera rascunhos fundamentados: não apresenta declarações à alfândega dos EUA, não substitui o despachante
          licenciado e não é assessoria jurídica. Classificação e alíquotas devem ser validadas por um profissional.
          Empresas e produtos da demo são fictícios. Hack Brasil 2026 · Trilha Logística &amp; automação.
        </footer>
      </body>
    </html>
  );
}
