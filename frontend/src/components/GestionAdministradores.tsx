import { useEffect, useState, type FormEvent } from "react";

interface Administrador {
  id_admin: number;
  usuario: string;
  nombre_completo: string;
  activo?: boolean;
  fecha_creacion?: string;
}

interface GestionAdministradores {
  onVolver?: () => void;
}

function GestionAdministradores({ onVolver }: GestionAdministradores) {
  const [administradores, setAdministradores] = useState<Administrador[]>([]);
  const [usuario, setUsuario] = useState("");
  const [nombreCompleto, setNombreCompleto] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cargando, setCargando] = useState(false);

  const cargarAdministradores = async () => {
    setCargando(true);
    setError("");
    try {
      const res = await fetch("http://localhost:4000/api/administradores");
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Error al cargar administradores");
        return;
      }

      setAdministradores(Array.isArray(data) ? data : []);
    } catch {
      setError("No se pudo conectar con el servidor");
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarAdministradores();
  }, []);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setError("");

    try {
      const res = await fetch("http://localhost:4000/api/administradores", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          usuario,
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
      setUsuario("");
      setNombreCompleto("");
      setPassword("");
      await cargarAdministradores();
    } catch {
      setError("Error al conectar con el servidor");
    }
  };

  return (
    <div>
      {onVolver && (
        <button type="button" onClick={onVolver}>
          ← Volver
        </button>
      )}
      <h2>Administradores</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="admin-usuario">Usuario / Correo</label>
          <input
            id="admin-usuario"
            type="email"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="admin-nombre">Nombre completo</label>
          <input
            id="admin-nombre"
            type="text"
            value={nombreCompleto}
            onChange={(e) => setNombreCompleto(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="admin-password">Contraseña</label>
          <input
            id="admin-password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <button type="submit">Agregar administrador</button>
      </form>

      {mensaje && <p>{mensaje}</p>}
      {error && <p>{error}</p>}

      <h3>Administradores registrados</h3>

      {cargando ? (
        <p>Cargando...</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre completo</th>
              <th>Usuario / Correo</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {administradores.map((admin) => (
              <tr key={admin.id_admin}>
                <td>{admin.id_admin}</td>
                <td>{admin.nombre_completo}</td>
                <td>{admin.usuario}</td>
                <td>{admin.activo === false ? "Inactivo" : "Activo"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default GestionAdministradores;