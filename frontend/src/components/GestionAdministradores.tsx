import { useState } from "react";
import VerAdministradores from "./VerAdministradores";
import AgregarAdministrador from "./AgregarAdministrador";

function GestionAdministradores({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<"menu" | "ver" | "agregar">("menu");

  if (seccion === "ver") {
    return <VerAdministradores onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "agregar") {
    return <AgregarAdministrador onVolver={() => setSeccion("menu")} />;
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Administradores</h1>

      <button onClick={() => setSeccion("ver")}>Ver administradores</button>
      <button onClick={() => setSeccion("agregar")}>Agregar administradores</button>
    </main>
  );
}

export default GestionAdministradores;