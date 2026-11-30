import { useState } from "react";
import { FaTruck, FaPlus } from "react-icons/fa";
import MostrarOrdenes from "./MostrarOrdenes";
import RegistrarOrdenManual from "./RegistrarOrdenManual";
import PanelBotones from "./PanelBotones";

function VistaOrdenesAdmin({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<"menu" | "mostrar" | "manual">("menu");

  if (seccion === "mostrar") {
    return <MostrarOrdenes onVolver={() => setSeccion("menu")} />;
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
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Ordenes</h1>

      <PanelBotones
        opciones={[
          { texto: "Mostrar ordenes", icono: <FaTruck size={48} />, accion: () => setSeccion("mostrar") },
          { texto: "Registrar orden manual", icono: <FaPlus size={48} />, accion: () => setSeccion("manual") },
        ]}
      />
    </main>
  );
}

export default VistaOrdenesAdmin;