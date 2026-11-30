import { useState } from "react";
import { nivelPassword } from "./nivelPassword";

function RestablecerPassword({
  token,
  onVolver,
  onIrAIniciarSesion,
}: {
  token: string;
  onVolver: () => void;
  onIrAIniciarSesion: () => void;
}) {
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [listo, setListo] = useState(false);

  async function guardar() {
    setMensaje("");

    if (!nueva) {
      setMensaje("Escribe la nueva contraseña");
      return;
    }

    if (nueva !== repetir) {
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/auth/restablecer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: nueva }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.message || "No se pudo cambiar la contraseña");
        return;
      }

      setListo(true);
      setMensaje(data.message || "Contraseña actualizada");
    } catch {
      setMensaje("Error al conectar con el servidor");
    }
  }

  if (listo) {
    return (
      <main className="form_pagina">
        <div className="form_tarjeta">
          <h2>Contraseña actualizada</h2>
          <p>{mensaje}</p>
          <button type="button" className="btnComprar" onClick={onIrAIniciarSesion}>
            Iniciar sesión
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="form_pagina">
      <div className="form_tarjeta">
        <button type="button" className="form_volver" onClick={onVolver}>
          ← Volver
        </button>

        <h2>Nueva contraseña</h2>

        <label className="form_campo">
          Nueva contraseña
          <input
            type="password"
            value={nueva}
            onChange={(e) => setNueva(e.target.value)}
          />
        </label>

        {nueva && <p className="form_nivel">Seguridad: {nivelPassword(nueva)}</p>}

        <label className="form_campo">
          Repetir contraseña
          <input
            type="password"
            value={repetir}
            onChange={(e) => setRepetir(e.target.value)}
          />
        </label>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}

        <button type="button" className="btnComprar" onClick={guardar}>
          Guardar
        </button>
      </div>
    </main>
  );
}

export default RestablecerPassword;