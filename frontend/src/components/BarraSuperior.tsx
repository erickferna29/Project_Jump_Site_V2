import type { ReactNode } from "react";

function BarraSuperior({ children }: { children: ReactNode }) {
  return (
    <header>
      <h2>Diversiones Case</h2>
      {children}
    </header>
  );
}

export default BarraSuperior;