import { useState } from "react";

function IconoUsuario() {
  const [abierto, setAbierto] = useState(false);
  return (
    <div>
      <button onClick={() => setAbierto(!abierto)}>Usuario</button>
      {abierto && (
        <div>
          <button>Crear cuenta</button>
          <button>Iniciar sesión</button>
        </div>
      )}
    </div>
  );
}
export default IconoUsuario;