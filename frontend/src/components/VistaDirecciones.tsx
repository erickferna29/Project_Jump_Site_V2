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
  onVolver: () => void;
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

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Direcciones</h1>

      {error && <p>{error}</p>}

      {mostrarForm ? (
        <section>
          <h2>{editandoId ? "Editar dirección" : "Agregar dirección"}</h2>

          {campos.map(({ clave, etiqueta }) => (
            <div key={clave}>
              <label>{etiqueta}</label>
              <br />
              <input
                value={form[clave]}
                onChange={(e) => setForm({ ...form, [clave]: e.target.value })}
              />
            </div>
          ))}

          <button onClick={guardar}>Guardar</button>
          <button onClick={cerrarForm}>Cancelar</button>
        </section>
      ) : (
        <section>
          {direcciones.length === 0 && <p>No tienes direcciones guardadas.</p>}

          {direcciones.map((d) => (
            <div key={d.ID_Direccion}>
              <h3>{d.Alias}</h3>
              <p>
                {d.Calle_Numero}, {d.Colonia}, C.P. {d.Codigo_Postal}
              </p>
              <p>{d.Tipo_Edificio}</p>
              <p>{d.Detalles}</p>

              {confirmandoId === d.ID_Direccion ? (
                <>
                  <span>¿Eliminar esta dirección? </span>
                  <button onClick={() => eliminar(d.ID_Direccion)}>Sí</button>
                  <button onClick={() => setConfirmandoId(null)}>No</button>
                </>
              ) : (
                <>
                  <button onClick={() => abrirEditar(d)}>Editar</button>
                  <button onClick={() => setConfirmandoId(d.ID_Direccion)}>Eliminar</button>
                </>
              )}
            </div>
          ))}

          <button onClick={abrirNueva}>Agregar dirección</button>
        </section>
      )}
    </main>
  );
}

export default VistaDirecciones;