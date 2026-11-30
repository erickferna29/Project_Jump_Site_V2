import { useState } from "react";

function IniciarSesion({
  onExito,
  onOlvide,
}: {
  onExito: () => void;
  onOlvide: () => void;
}) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  async function entrar() {
    setMensaje("");

    if (!correo.trim() || !password) {
      setMensaje("Correo y Contraseña son obligatorios");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          correo: correo.trim(),
          password,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.message || data.error || "Correo o contraseña incorrectos");
        return;
      }

      if (data.usuario) {
        localStorage.setItem("usuario", JSON.stringify(data.usuario));
      }

      if (data.rol) {
        localStorage.setItem("rol", data.rol);
      }

      alert(data.message || "Inicio de sesión exitoso");
      onExito();
    } catch (error) {
      console.error("Error al iniciar sesion:", error);
      setMensaje("Error al conectar con el servidor");
    }
  }

    return (
    <main className="form_pagina">
      <div className="form_tarjeta">

        <h2>Iniciar sesión</h2>

        <label className="form_campo">
          Correo
          <input
            type="email"
            value={correo}
            onChange={(e) => setCorreo(e.target.value)}
          />
        </label>

        <label className="form_campo">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}

        <button type="button" className="btnComprar" onClick={entrar}>
          Entrar
        </button>
        <button type="button" className="form_link" onClick={onOlvide}>
          ¿Olvidaste tu contraseña?
        </button>
      </div>
    </main>
  );
}

export default IniciarSesion;