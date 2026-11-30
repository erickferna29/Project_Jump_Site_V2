import { useState } from "react";
import { GrUserAdmin } from "react-icons/gr";
import { FaUserPlus } from "react-icons/fa6";
import VerAdministradores from "./VerAdministradores";
import AgregarAdministrador from "./AgregarAdministrador";
import PanelBotones from "./PanelBotones";

function GestionAdministradores({ onVolver }: { onVolver: () => void }) {
  const [seccion, setSeccion] = useState<"menu" | "ver" | "agregar">("menu");

  if (seccion === "ver") {
    return <VerAdministradores onVolver={() => setSeccion("menu")} />;
  }

  if (seccion === "agregar") {
    return <AgregarAdministrador onVolver={() => setSeccion("menu")} />;
  }

  return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Administradores</h1>

      <PanelBotones
        opciones={[
          { texto: "Ver administradores", icono: <GrUserAdmin size={48} />, accion: () => setSeccion("ver") },
          { texto: "Agregar administradores", icono: <FaUserPlus size={48} />, accion: () => setSeccion("agregar") },
        ]}
      />
    </main>
  );
}

export default GestionAdministradores;