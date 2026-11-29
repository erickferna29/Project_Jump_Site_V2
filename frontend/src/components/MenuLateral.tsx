import { useState } from "react";

interface MenuLateralProps {
  onCategorias: () => void;
  onOfertas: () => void;
  onPanelAdmin?: () => void;
  onAgregarProductos?: () => void;
  rol?: string | null;
}

function MenuLateral({
  onCategorias,
  onOfertas,
  onPanelAdmin,
  onAgregarProductos,
  rol,
}: MenuLateralProps) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button type="button" onClick={() => setAbierto(!abierto)}>
        Menu
      </button>

      {abierto && (
        <div>
          <button
            onClick={() => {
              onCategorias();
              setAbierto(false);
            }}
          >
            Categorias
          </button>

          <button
            onClick={() => {
              onOfertas();
              setAbierto(false);
            }}
          >
            Ofertas
          </button>

          {rol === "admin" && onPanelAdmin && (
            <button
              type="button"
              onClick={() => {
                onPanelAdmin();
                setAbierto(false);
              }}
            >
              Panel de Admins
            </button>
          )}

          {rol === "admin" && onAgregarProductos && (
            <button
              type="button"
              onClick={() => {
                onAgregarProductos();
                setAbierto(false);
              }}
            >
              Agregar Productos
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default MenuLateral;