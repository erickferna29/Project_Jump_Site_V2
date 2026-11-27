import { useState } from "react";

function IconoUsuario({ onCrearCuenta }: { onCrearCuenta: () => void }) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button onClick={() => setAbierto(!abierto)}>Usuario</button>

      {abierto && (
        <div>
          <button onClick={() => {
              onCrearCuenta();
              setAbierto(false);
            }}
          >
            Crear cuenta
          </button>
          <button>Iniciar sesión</button>
        </div>
      )}
    </div>
  );
}

export default IconoUsuario;