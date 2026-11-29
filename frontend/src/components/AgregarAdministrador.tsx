import { useState, type FormEvent } from "react";
import { nivelPassword } from "./nivelPassword";

function AgregarAdministrador({ onVolver }: { onVolver: () => void }) {
  const [correo, setCorreo] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");

  async function guardar(e: FormEvent) {
    e.preventDefault();
    setMensaje("");
    setError("");

    if (password !== repetir) {
      setError("Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/administradores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          usuario: correo,
          nombre_completo: nombreCompleto,
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "No se pudo registrar el administrador");
        return;
      }

      setMensaje(data.message || "Administrador registrado con exito");
      setCorreo("");
      setNombreCompleto("");
      setPassword("");
      setRepetir("");
    } catch {
      setError("Error al conectar con el servidor");
    }
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Agregar administrador</h1>

      <form onSubmit={guardar}>
        <div>
          <label>Correo</label>
          <br />
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Nombre completo</label>
          <br />
          <input
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            required
          />
        </div>

        <div>
          <label>Contraseña</label>
          <br />
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        {password && <p>Seguridad: {nivelPassword(password)}</p>}

        <div>
          <label>Repetir contraseña</label>
          <br />
          <input
            type="password"
            value={repetir}
            onChange={(e) => setRepetir(e.target.value)}
            required
          />
        </div>

        <button type="submit">Agregar administrador</button>
      </form>

      {mensaje && <p>{mensaje}</p>}
      {error && <p>{error}</p>}
    </main>
  );
}

export default AgregarAdministrador;