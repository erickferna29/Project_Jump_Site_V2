import { useState } from "react";

interface MenuLateralProps {
  onCategorias: () => void;
  onOfertas: () => void;
  onAdministradores?: () => void;
  rol?: string | null;
}

function MenuLateral({
  onCategorias,
  onOfertas,
  onAdministradores,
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

          {rol === "admin" && onAdministradores && (
            <button
              type="button"
              onClick={() => {
                onAdministradores();
                setAbierto(false);
              }}
            >
              Administradores
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default MenuLateral;