import { useState } from "react";

function RecuperarPassword({ onVolver }: { onVolver: () => void }) {
  const [correo, setCorreo] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar() {
    setMensaje("");

    if (!correo.trim()) {
      setMensaje("Escribe tu correo");
      return;
    }

    try {
      setEnviando(true);
      const res = await fetch("http://localhost:4000/api/auth/recuperar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ correo: correo.trim() }),
      });

      const data = await res.json();
      setMensaje(data.message || "Listo");
    } catch {
      setMensaje("Error al conectar con el servidor");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h2>Recuperar contraseña</h2>
      <p>Escribe el correo de tu cuenta y te enviaremos un enlace para cambiarla.</p>

      <div>
        <label>Correo</label>
        <br />
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
      </div>

      {mensaje && <p>{mensaje}</p>}

      <button onClick={enviar} disabled={enviando}>
        {enviando ? "Enviando..." : "Enviar enlace"}
      </button>
    </main>
  );
}

export default RecuperarPassword;