import { useState } from "react";
import MostrarOrdenes from "./MostrarOrdenes";
import AgregarOrden from "./AgregarOrden";
import RegistrarOrdenManual from "./RegistrarOrdenManual";

function VistaOrdenesAdmin({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<
    "menu" | "mostrar" | "agregar" | "manual"
  >("menu");

  if (seccion === "mostrar") {
    return <MostrarOrdenes onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "agregar") {
    return <AgregarOrden onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "manual") {
    return (
      <RegistrarOrdenManual
        onVolver={() => setSeccion("menu")}
        onOrdenCreada={() => setSeccion("mostrar")}
      />
    );
  }

  return (
    <main>
      <button type="button" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Ordenes</h1>

      <button type="button" onClick={() => setSeccion("mostrar")}>
        Mostrar ordenes
      </button>
      
      <button type="button" onClick={() => setSeccion("manual")}>
        Registrar orden manual
      </button>
    </main>
  );
}

export default VistaOrdenesAdmin;