import { useState } from "react";
import { UserRound } from "lucide-react";

function IconoUsuario({
  sesionIniciada,
  rol,
  onCrearCuenta,
  onIniciarSesion,
  onVerAdmin,
  onVerPerfil,
  onVerDirecciones,
  onVerPedidos,
  onCerrarSesion,
}: {
  sesionIniciada: boolean;
  onCrearCuenta: () => void;
  onIniciarSesion: () => void;
  onVerAdmin?: () => void;
  onVerPerfil: () => void;
  onVerDirecciones: () => void;
  onVerPedidos: () => void;
  onCerrarSesion: () => void;
  rol: string | null;
}) {
  const [abierto, setAbierto] = useState(false);
  const usuarioGuardado = sesionIniciada ? localStorage.getItem("usuario") : null;
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

  const nombreUsuario =
    usuario?.Nombre || usuario?.nombre_completo || usuario?.nombre || "Usuario";

  return (
    <div>
      <button
        type="button"
        className="btn_icono"
        aria-label={sesionIniciada ? `Cuenta de ${nombreUsuario}` : "Cuenta"}
        title={sesionIniciada ? nombreUsuario : "Cuenta"}
        onClick={() => setAbierto((prev) => !prev)}
      >
        <UserRound size={26} strokeWidth={1.75} />
      </button>

      {abierto && (
        <div className="menu_usuario">
          {sesionIniciada && (
            <p className="menu_usuario_nombre">
              {nombreUsuario}
              {rol === "admin" ? " (Admin)" : ""}
            </p>
          )}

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
              {rol === "admin" && onVerAdmin && (
                <button
                  type="button"
                  onClick={() => {
                    onVerAdmin();
                    setAbierto(false);
                  }}
                >
                  Ver Admin
                </button>
              )}

              <button
                type="button"
                onClick={() => {
                  onVerPerfil();
                  setAbierto(false);
                }}
              >
                Tu perfil
              </button>

              <button
                type="button"
                onClick={() => {
                  onVerDirecciones();
                  setAbierto(false);
                }}
              >
                Direcciones
              </button>

              <button
                type="button"
                onClick={() => {
                  onVerPedidos();
                  setAbierto(false);
                }}
              >
                Pedidos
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