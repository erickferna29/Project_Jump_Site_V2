import { useState } from "react";

function BarraBusqueda() {
  const [texto, setTexto] = useState("");

  return (
    <div>
      <input
        placeholder="Buscar"
        value={texto}
        onChange={(e) => setTexto(e.target.value)}
      />
    </div>
  );
}

export default BarraBusqueda;