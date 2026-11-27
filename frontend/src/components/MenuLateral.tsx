import { useState } from "react";

function MenuLateral({ onCategorias }: { onCategorias: () => void }) {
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
            Categorías
          </button>
          <button>Ofertas</button>
        </div>
      )}
    </div>
  );
}

export default MenuLateral;