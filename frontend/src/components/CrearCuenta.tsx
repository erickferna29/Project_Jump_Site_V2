import { useState } from "react";
import { nivelPassword } from "./nivelPassword";

function CrearCuenta() {
  const [nombre, setNombre] = useState("");
  const [numCel, setNumCel] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [password, setPassword] = useState("");
  const [repetir, setRepetir] = useState("");
  const [mensaje, setMensaje] = useState("");

  const registrar = async () => {
    setMensaje("");

    if (password !== repetir) {
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    try {
      const res = await fetch("http://localhost:4000/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre,
          num_cel: numCel,
          correo,
          direccion,
          password,
        }),
      });

      const data = await res.json();
      alert(data.message || data.error);

      if (res.ok) {
        setNombre("");
        setNumCel("");
        setCorreo("");
        setDireccion("");
        setPassword("");
        setRepetir("");
      }
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <main className="form_pagina">
      <div className="form_tarjeta">

        <h2>Crear cuenta</h2>

        <label className="form_campo">
          Nombre
          <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
        </label>

        <label className="form_campo">
          Número de celular
          <input value={numCel} onChange={(e) => setNumCel(e.target.value)} />
        </label>

        <label className="form_campo">
          Correo
          <input value={correo} onChange={(e) => setCorreo(e.target.value)} />
        </label>

        <label className="form_campo">
          Dirección
          <input value={direccion} onChange={(e) => setDireccion(e.target.value)} />
        </label>

        <label className="form_campo">
          Contraseña
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>

        {password && <p className="form_nivel">Seguridad: {nivelPassword(password)}</p>}

        <label className="form_campo">
          Repetir contraseña
          <input
            type="password"
            value={repetir}
            onChange={(e) => setRepetir(e.target.value)}
          />
        </label>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}

        <button type="button" className="btnComprar" onClick={registrar}>
          Registrarse
        </button>
      </div>
    </main>
  );
}

export default CrearCuenta;