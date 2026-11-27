import { useState } from "react";

function IniciarSesion({
  onVolver,
  onExito,
}: {
  onVolver: () => void;
  onExito: () => void;
}) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  function entrar() {
    if (correo === "admin@admin.com" && password === "admin123") {
      onExito();
    } else {
      setMensaje("Correo o contraseña incorrectos");
    }
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h2>Iniciar sesión</h2>

      <div>
        <label>Correo</label>
        <br />
        <input value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </div>

      <div>
        <label>Contraseña</label>
        <br />
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
      </div>

      {mensaje && <p>{mensaje}</p>}

      <button onClick={entrar}>Entrar</button>
    </main>
  );
}

export default IniciarSesion;