import { useEffect, useState } from "react";
import type { Direccion } from "./Interfaces/direccion";

const API = "http://localhost:4000/api";

const formVacio = {
  Alias: "",
  Calle_Numero: "",
  Colonia: "",
  Codigo_Postal: "",
  Tipo_Edificio: "",
  Detalles: "",
};

const campos: { clave: keyof typeof formVacio; etiqueta: string }[] = [
  { clave: "Alias", etiqueta: "Alias (ej. Casa)" },
  { clave: "Calle_Numero", etiqueta: "Calle y número" },
  { clave: "Colonia", etiqueta: "Colonia" },
  { clave: "Codigo_Postal", etiqueta: "Código postal" },
  { clave: "Tipo_Edificio", etiqueta: "Tipo de edificio" },
  { clave: "Detalles", etiqueta: "Detalles" },
];

function VistaDirecciones({
  clienteId,
  onVolver,
}: {
  clienteId: number;
  onVolver?: () => void;
}) {
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [mostrarForm, setMostrarForm] = useState(false);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<number | null>(null);
  const [form, setForm] = useState(formVacio);

  useEffect(() => {
    async function cargarDirecciones() {
      try {
        const respuesta = await fetch(`${API}/clientes/${clienteId}/direcciones`);

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: Direccion[] = await respuesta.json();
        setDirecciones(datos);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      }
    }

    cargarDirecciones();
  }, [clienteId, version]);

  function abrirNueva() {
    setEditandoId(null);
    setForm(formVacio);
    setError("");
    setMostrarForm(true);
  }

  function abrirEditar(d: Direccion) {
    setEditandoId(d.ID_Direccion);
    setForm({
      Alias: d.Alias,
      Calle_Numero: d.Calle_Numero,
      Colonia: d.Colonia,
      Codigo_Postal: d.Codigo_Postal,
      Tipo_Edificio: d.Tipo_Edificio ?? "",
      Detalles: d.Detalles ?? "",
    });
    setError("");
    setMostrarForm(true);
  }

  function cerrarForm() {
    setMostrarForm(false);
    setEditandoId(null);
    setForm(formVacio);
  }

  async function guardar() {
    try {
      const url = editandoId
        ? `${API}/direcciones/${editandoId}`
        : `${API}/clientes/${clienteId}/direcciones`;

      const respuesta = await fetch(url, {
        method: editandoId ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, clienteId }),
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json();
        throw new Error(datos.error || `La API respondió con estado ${respuesta.status}`);
      }

      setError("");
      cerrarForm();
      setVersion((v) => v + 1);
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  async function eliminar(id: number) {
    try {
      const respuesta = await fetch(`${API}/direcciones/${id}?clienteId=${clienteId}`, {
        method: "DELETE",
      });

      if (!respuesta.ok) {
        throw new Error(`La API respondió con estado ${respuesta.status}`);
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

  if (mostrarForm) {
    return (
      <main className="form_pagina">
        <div className="form_tarjeta">
          <h2>{editandoId ? "Editar dirección" : "Agregar dirección"}</h2>

          {campos.map(({ clave, etiqueta }) => (
            <label key={clave} className="form_campo">
              {etiqueta}
              <input
                value={form[clave]}
                onChange={(e) => setForm({ ...form, [clave]: e.target.value })}
              />
            </label>
          ))}

          {error && <p className="form_mensaje">{error}</p>}

          <button type="button" className="btnComprar" onClick={guardar}>
            Guardar
          </button>
          <button type="button" className="form_link" onClick={cerrarForm}>
            Cancelar
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="cuenta_pagina">
      {onVolver && (
        <button type="button" className="form_volver" onClick={onVolver}>
          ← Volver al checkout
        </button>
      )}

      <h1>Direcciones</h1>

      {error && <p className="form_mensaje">{error}</p>}

      {direcciones.length === 0 ? (
        <p>No tienes direcciones guardadas.</p>
      ) : (
        <div className="cuenta_lista">
          {direcciones.map((d) => (
            <article key={d.ID_Direccion} className="form_tarjeta">
              <h3>{d.Alias}</h3>
              <p>
                {d.Calle_Numero}, {d.Colonia}
              </p>
              <p>C.P. {d.Codigo_Postal}</p>
              <p>{d.Tipo_Edificio}</p>
              {d.Detalles && <p>{d.Detalles}</p>}

              <div className="cuenta_acciones">
                {confirmandoId === d.ID_Direccion ? (
                  <>
                    <span>¿Eliminar esta dirección?</span>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => eliminar(d.ID_Direccion)}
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
                  <>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => abrirEditar(d)}
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => setConfirmandoId(d.ID_Direccion)}
                    >
                      Eliminar
                    </button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <button type="button" className="btnComprar" onClick={abrirNueva}>
        Agregar dirección
      </button>
    </main>
  );
}

export default VistaDirecciones;