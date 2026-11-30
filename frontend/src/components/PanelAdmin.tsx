import { FaTruck } from "react-icons/fa";
import { MdOutlineInventory } from "react-icons/md";
import { RiAdminLine } from "react-icons/ri";
import PanelBotones from "./PanelBotones";

function PanelAdmin({
  onAdministradores,
  onOrdenes,
  onProductos,
  onVolver,
}: {
  onAdministradores: () => void;
  onOrdenes: () => void;
  onProductos: () => void;
  onVolver: () => void;
}) {
  return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Panel de Admins</h1>

      <PanelBotones
        opciones={[
          { texto: "Administradores", icono: <RiAdminLine size={48} />, accion: onAdministradores },
          { texto: "Ordenes", icono: <FaTruck size={48} />, accion: onOrdenes },
          { texto: "Productos", icono: <MdOutlineInventory size={48} />, accion: onProductos },
        ]}
      />
    </main>
  );
}

export default PanelAdmin;