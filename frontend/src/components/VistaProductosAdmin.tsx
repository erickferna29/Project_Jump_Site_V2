import { useState } from "react";
import { MdOutlineInventory } from "react-icons/md";
import { FaPlus } from "react-icons/fa";
import MostrarProductos from "./MostrarProductos";
import AgregarProducto from "./AgregarProducto";
import PanelBotones from "./PanelBotones";

function VistaProductosAdmin({
  onVolver,
  onCambio,
}: {
  onVolver: () => void;
  onCambio: () => void;
}) {
  const [seccion, setSeccion] = useState<"menu" | "mostrar" | "agregar">("menu");

  if (seccion === "mostrar") {
    return <MostrarProductos onVolver={() => setSeccion("menu")} onCambio={onCambio} />;
  }

  if (seccion === "agregar") {
    return (
      <AgregarProducto
        onVolver={() => setSeccion("menu")}
        onProductoAgregado={onCambio}
      />
    );
  }

  return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Productos</h1>

      <PanelBotones
        opciones={[
          { texto: "Agregar productos", icono: <FaPlus size={48} />, accion: () => setSeccion("agregar") },
          { texto: "Mostrar productos", icono: <MdOutlineInventory size={48} />, accion: () => setSeccion("mostrar") },
        ]}
      />
    </main>
  );
}

export default VistaProductosAdmin;