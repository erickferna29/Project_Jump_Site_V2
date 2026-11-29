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
      <main>
        <h2>Contraseña actualizada</h2>
        <p>{mensaje}</p>
        <button onClick={onIrAIniciarSesion}>Iniciar sesión</button>
      </main>
    );
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h2>Nueva contraseña</h2>

      <div>
        <label>Nueva contraseña</label>
        <br />
        <input
          type="password"
          value={nueva}
          onChange={(e) => setNueva(e.target.value)}
        />
      </div>

      {nueva && <p>Seguridad: {nivelPassword(nueva)}</p>}

      <div>
        <label>Repetir contraseña</label>
        <br />
        <input
          type="password"
          value={repetir}
          onChange={(e) => setRepetir(e.target.value)}
        />
      </div>

      {mensaje && <p>{mensaje}</p>}

      <button onClick={guardar}>Guardar</button>
    </main>
  );
}

export default RestablecerPassword;