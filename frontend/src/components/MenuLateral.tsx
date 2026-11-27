import { useState } from "react";

function MenuLateral({
  onCategorias,
  onOfertas,
}: {
  onCategorias: () => void;
  onOfertas: () => void;
}) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button onClick={() => setAbierto(!abierto)}>Menu</button>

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
        </div>
      )}
    </div>
  );
}

export default MenuLateral;