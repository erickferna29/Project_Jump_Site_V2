import { useState } from "react";

function IconoUsuario({
  sesionIniciada,
  onCrearCuenta,
  onIniciarSesion,
  onCerrarSesion,
}: {
  sesionIniciada: boolean;
  onCrearCuenta: () => void;
  onIniciarSesion: () => void;
  onCerrarSesion: () => void;
}) {
  const [abierto, setAbierto] = useState(false);

  return (
    <div>
      <button onClick={() => setAbierto(!abierto)}>Usuario</button>

      {abierto && (
        <div>
          {!sesionIniciada && (
            <>
              <button
                onClick={() => {
                  onCrearCuenta();
                  setAbierto(false);
                }}
              >
                Crear cuenta
              </button>

              <button
                onClick={() => {
                  onIniciarSesion();
                  setAbierto(false);
                }}
              >
                Iniciar sesión
              </button>
            </>
          )}

          {sesionIniciada && (
            <button
              onClick={() => {
                onCerrarSesion();
                setAbierto(false);
              }}
            >
              Cerrar sesión
            </button>
          )}
        </div>
      )}
    </div>
  );
}

export default IconoUsuario;