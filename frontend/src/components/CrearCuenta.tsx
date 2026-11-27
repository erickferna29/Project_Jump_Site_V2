import { useState } from "react";

function CrearCuenta({ onVolver }: { onVolver: () => void }) {
  const [nombre, setNombre] = useState("");
  const [numCel, setNumCel] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [password, setPassword] = useState("");

  const registrar = async () => {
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
      }
    } catch (error) {
      console.error(error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h2>Crear cuenta</h2>

      <div>
        <label>Nombre</label>
        <br />
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>

      <div>
        <label>Número de celular</label>
        <br />
        <input value={numCel} onChange={(e) => setNumCel(e.target.value)} />
      </div>

      <div>
        <label>Correo</label>
        <br />
        <input value={correo} onChange={(e) => setCorreo(e.target.value)} />
      </div>

      <div>
        <label>Dirección</label>
        <br />
        <input value={direccion} onChange={(e) => setDireccion(e.target.value)} />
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

      <button onClick={registrar}>Registrarse</button>
    </main>
  );
}

export default CrearCuenta;