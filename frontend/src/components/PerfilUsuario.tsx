import { useState } from "react";

interface Usuario {
  ID: number;
  Nombre: string;
  Num_cel: string | null;
  Correo: string;
  Direccion: string | null;
}

function PerfilUsuario({
  onVolver,
  onCerrarSesion,
}: {
  onVolver: () => void;
  onCerrarSesion: () => void;
}) {
  const usuarioGuardado = localStorage.getItem("usuario");
  const usuarioInicial: Usuario | null = usuarioGuardado
    ? JSON.parse(usuarioGuardado)
    : null;

  const [nombre, setNombre] = useState(usuarioInicial?.Nombre || "");
  const [numCel, setNumCel] = useState(usuarioInicial?.Num_cel || "");
  const [correo, setCorreo] = useState(usuarioInicial?.Correo || "");
  const [direccion, setDireccion] = useState(usuarioInicial?.Direccion || "");
  const [mensaje, setMensaje] = useState("");

  if (!usuarioInicial) {
    return (
      <main>
        <button onClick={onVolver}>← Volver</button>
        <p>No has iniciado sesión.</p>
      </main>
    );
  }

  async function guardarCambios() {
    setMensaje("");

    try {
      const res = await fetch(
        `http://localhost:4000/api/clientes/${usuarioInicial!.ID}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            nombre,
            num_cel: numCel,
            correo,
            direccion,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        setMensaje(data.message || "Error al actualizar perfil");
        return;
      }

      localStorage.setItem("usuario", JSON.stringify(data.usuario));
      setMensaje(data.message || "Perfil actualizado");
    } catch (error) {
      console.error("Error al guardar perfil:", error);
      setMensaje("Error al conectar con el servidor");
    }
  }

  function cerrarSesion() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("rol");
    onCerrarSesion();
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h2>Mi Perfil</h2>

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
        <input
          type="email"
          value={correo}
          onChange={(e) => setCorreo(e.target.value)}
        />
      </div>

      <div>
        <label>Dirección</label>
        <br />
        <input
          value={direccion}
          onChange={(e) => setDireccion(e.target.value)}
        />
      </div>

      {mensaje && <p>{mensaje}</p>}

      <button onClick={guardarCambios}>Guardar cambios</button>
      <button onClick={cerrarSesion}>Cerrar sesión</button>
    </main>
  );
}

export default PerfilUsuario;