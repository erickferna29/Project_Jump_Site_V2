import { useState } from "react";
import { FiMenu, FiX } from "react-icons/fi";

interface MenuLateralProps {
  onInicio: () => void;
  onCategorias: () => void;
  onOfertas: () => void;
  onPanelAdmin?: () => void;
  rol?: string | null;
}

function MenuLateral({
  onInicio,
  onCategorias,
  onOfertas,
  onPanelAdmin,
  rol,
}: MenuLateralProps) {
  const [abierto, setAbierto] = useState(false);

  const opciones = [
    { texto: "Inicio", accion: onInicio },
    { texto: "Categorías", accion: onCategorias },
    { texto: "Ofertas Especiales", accion: onOfertas },
    ...(rol === "admin" && onPanelAdmin
      ? [{ texto: "Panel de Admins", accion: onPanelAdmin }]
      : []),
  ];

  return (
    <div>
      <button
        type="button"
        className="btn_icono"
        aria-label="Abrir menú"
        aria-expanded={abierto}
        onClick={() => setAbierto(true)}
      >
        <FiMenu size={26} />
      </button>

      {abierto && (
        <>
          <div className="menu_fondo" onClick={() => setAbierto(false)} />

          <aside className="menu_panel">
            <div className="menu_panel_cabecera">
              <button
                type="button"
                className="btn_icono"
                aria-label="Cerrar menú"
                onClick={() => setAbierto(false)}
              >
                <FiX size={24} />
              </button>
            </div>

            <nav>
              {opciones.map((opcion) => (
                <button
                  key={opcion.texto}
                  type="button"
                  onClick={() => {
                    opcion.accion();
                    setAbierto(false);
                  }}
                >
                  {opcion.texto}
                </button>
              ))}
            </nav>
          </aside>
        </>
      )}
    </div>
  );
}

export default MenuLateral;