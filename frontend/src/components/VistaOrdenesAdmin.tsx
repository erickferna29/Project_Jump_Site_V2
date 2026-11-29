import { useState } from "react";
import MostrarOrdenes from "./MostrarOrdenes";
import AgregarOrden from "./AgregarOrden";

function VistaOrdenesAdmin({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<"menu" | "mostrar" | "agregar">("menu");

  if (seccion === "mostrar") {
    return <MostrarOrdenes onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "agregar") {
    return <AgregarOrden onVolver={() => setSeccion("menu")} />;
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Ordenes</h1>

      <button onClick={() => setSeccion("mostrar")}>Mostrar ordenes</button>
      <button onClick={() => setSeccion("agregar")}>Agregar ordenes</button>
    </main>
  );
}

export default VistaOrdenesAdmin;