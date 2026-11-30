export function Marca({ size = 34, fundoEscuro = true }: { size?: number; fundoEscuro?: boolean }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden="true">
      <path d="M 0 0 L 58 0 L 44 14 L 14 14 L 14 86 L 86 86 L 86 56 L 100 42 L 100 100 L 0 100 Z" fill={fundoEscuro ? "#FFFFFF" : "#0F292E"} />
      <path d="M 69 0 L 100 0 L 100 31 L 86 45 L 86 24 L 48 62 L 38 52 L 76 14 L 55 14 Z" fill={fundoEscuro ? "#14B8A6" : "#0D9488"} />
    </svg>
  );
}

export function Logo() {
  return (
    <>
      <Marca />
      <span>
        <span className="wm"><b>Nova</b><span> Rota</span></span>
        <span className="tag">COPILOTO DE EXPORTAÇÃO BRASIL → EUA</span>
      </span>
    </>
  );
}
