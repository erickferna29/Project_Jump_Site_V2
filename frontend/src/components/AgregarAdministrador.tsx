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
    <main className="form_pagina">
      <form className="form_tarjeta" onSubmit={guardar}>
        <button type="button" className="form_volver" onClick={onVolver}>
          ← Volver
        </button>

        <h2>Agregar administrador</h2>

        <label className="form_campo">
          Correo
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Nombre completo
          <input
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </label>

        {password && <p className="form_nivel">Seguridad: {nivelPassword(password)}</p>}

        <label className="form_campo">
          Repetir contraseña
          <input
            type="password"
            value={repetir}
            onChange={(e) => setRepetir(e.target.value)}
            required
          />
        </label>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}
        {error && <p className="form_mensaje">{error}</p>}

        <button type="submit" className="btnComprar">
          Agregar administrador
        </button>
      </form>
    </main>
  );
}

export default AgregarAdministrador;