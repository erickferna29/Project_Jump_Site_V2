import { useState } from "react";
import { FaTruck, FaPlus } from "react-icons/fa";
import MostrarOrdenes from "./MostrarOrdenes";
import AgregarOrden from "./AgregarOrden";
import PanelBotones from "./PanelBotones";

function VistaOrdenesAdmin({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<"menu" | "mostrar" | "agregar">("menu");

  if (seccion === "mostrar") {
    return <MostrarOrdenes onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "agregar") {
    return <AgregarOrden onVolver={() => setSeccion("menu")} />;
  }

  return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Ordenes</h1>

      <PanelBotones
        opciones={[
          { texto: "Mostrar ordenes", icono: <FaTruck size={48} />, accion: () => setSeccion("mostrar") },
          { texto: "Agregar ordenes", icono: <FaPlus size={48} />, accion: () => setSeccion("agregar") },
        ]}
      />
    </main>
  );
}

export default VistaOrdenesAdmin;