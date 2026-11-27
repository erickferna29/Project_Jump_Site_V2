import { useState } from "react";

function MenuLateral() {
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button onClick={() => setAbierto(!abierto)}>Menu</button>

      {abierto && (
        <div>
          <button>Categorias</button>
          <button>Ofertas</button>
        </div>
      )}
    </div>
  );
}

export default MenuLateral;