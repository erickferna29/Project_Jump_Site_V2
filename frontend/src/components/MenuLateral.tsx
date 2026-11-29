import { useState } from "react";

interface MenuLateralProps {
  onCategorias: () => void;
  onOfertas: () => void;
  onPanelAdmin?: () => void;
  rol?: string | null;
}

function MenuLateral({
  onCategorias,
  onOfertas,
  onPanelAdmin,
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
        </div>
      )}
    </div>
  );
}

export default MenuLateral;