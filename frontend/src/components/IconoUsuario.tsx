import { useState } from "react";

function IconoUsuario({
  sesionIniciada,
  onCrearCuenta,
  onIniciarSesion,
  onVerPerfil,
  onCerrarSesion,
}: {
  sesionIniciada: boolean;
  onCrearCuenta: () => void;
  onIniciarSesion: () => void;
  onVerPerfil: () => void;
  onCerrarSesion: () => void;
}) {
  const [abierto, setAbierto] = useState(false);

  const usuarioGuardado = localStorage.getItem("usuario");
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  return (
    <div>
      <button type="button" onClick={() => setAbierto((prev) => !prev)}>
        {sesionIniciada && usuario?.Nombre ? usuario.Nombre : "Usuario"}
        </button>

      {abierto && (
        <div>
          {!sesionIniciada ? (
            <>
              <button
              type="button"
                onClick={() => {
                  onCrearCuenta();
                  setAbierto(false);
                }}
              >
                Crear cuenta
              </button>

              <button
                type="button"
                onClick={() => {
                  onIniciarSesion();
                  setAbierto(false);
                }}
              >
                Iniciar sesión
              </button>
            </>
          ) : (
          <>
            <button
              type="button"
              onClick={() => {
                onVerPerfil();
                setAbierto(false);
              }}
            >
              Mi Perfil
            </button>
          
          <button
            type="button"
            onClick={() => {
              onCerrarSesion();
              setAbierto(false);
            }}
          >
            Cerrar sesión
          </button>
          </>
        )}
        </div>
      )}
    </div>
  );
}

export default IconoUsuario;