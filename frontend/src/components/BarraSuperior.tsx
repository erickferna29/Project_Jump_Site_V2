import type { ReactNode } from "react";

function BarraSuperior({ children }: { children: ReactNode }) {
  return (
    <header>{children}</header>
  );
}

export default BarraSuperior;