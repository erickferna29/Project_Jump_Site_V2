import { useState } from "react";

function CrearCuenta({ onVolver }: { onVolver: () => void }) {
  const [nombre, setNombre] = useState("");
  const [numCel, setNumCel] = useState("");
  const [correo, setCorreo] = useState("");
  const [direccion, setDireccion] = useState("");
  const [password, setPassword] = useState("");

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

      <button>Registrarse</button>
    </main>
  );
}

export default CrearCuenta;