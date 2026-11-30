import { useEffect, useState } from "react";

interface Administrador {
  id_admin: number;
  usuario: string;
  nombre_completo: string;
  activo?: boolean;
}

const API = "http://localhost:4000/api/administradores";

function VerAdministradores({ onVolver }: { onVolver: () => void }) {
  const [administradores, setAdministradores] = useState<Administrador[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [confirmandoId, setConfirmandoId] = useState<number | null>(null);

  useEffect(() => {
    async function cargar() {
      try {
        const res = await fetch(API);
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.message || "Error al cargar administradores");
        }

        setAdministradores(Array.isArray(data) ? data : []);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      } finally {
        setCargando(false);
      }
    }

    cargar();
  }, [version]);

  async function desactivar(id: number) {
    try {
      const res = await fetch(`${API}/${id}/desactivar`, { method: "PUT" });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "No se pudo desactivar");
      }

      setError("");
      setConfirmandoId(null);
      setVersion((v) => v + 1);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

    return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Administradores registrados</h1>

      {error && <p className="form_mensaje">{error}</p>}
      {cargando && <p>Cargando...</p>}

      <div className="cuenta_lista">
        {administradores.map((admin) => (
          <article key={admin.id_admin} className="form_tarjeta">
            <h3>{admin.nombre_completo}</h3>
            <span className="etiqueta_estado">
              {admin.activo === false ? "Inactivo" : "Activo"}
            </span>
            <p>ID: {admin.id_admin}</p>
            <p>Correo: {admin.usuario}</p>

            {admin.activo !== false && (
              <div className="cuenta_acciones">
                {confirmandoId === admin.id_admin ? (
                  <>
                    <span>¿Desactivar este administrador?</span>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => desactivar(admin.id_admin)}
                    >
                      Sí
                    </button>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => setConfirmandoId(null)}
                    >
                      No
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    className="btn_secundario"
                    onClick={() => setConfirmandoId(admin.id_admin)}
                  >
                    Desactivar
                  </button>
                )}
              </div>
            )}
          </article>
        ))}
      </div>
    </main>
  );
}

export default VerAdministradores;