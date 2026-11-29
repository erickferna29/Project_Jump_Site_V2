import { useEffect, useState } from "react";
import type { Producto } from "./Interfaces/producto";

const API = "http://localhost:4000/api";

const formVacio = {
  Nombre: "",
  Precio: "",
  Medidas: "",
  Genero: "Mixto",
  categorias: "",
  Stock: "",
  Imagen1: "",
  Imagen2: "",
  Imagen3: "",
  Imagen4: "",
};

function normalizarGenero(genero: string) {
  const g = genero.toLowerCase();
  return g === "boy" || g === "girl" ? g : "Mixto";
}

function MostrarProductos({
  onVolver,
  onCambio,
}: {
  onVolver: () => void;
  onCambio: () => void;
}) {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [version, setVersion] = useState(0);
  const [editandoId, setEditandoId] = useState<number | null>(null);
  const [confirmandoId, setConfirmandoId] = useState<number | null>(null);
  const [form, setForm] = useState(formVacio);

  useEffect(() => {
    async function cargar() {
      try {
        setError("");
        const res = await fetch(`${API}/datos?todos=1`);

        if (!res.ok) {
          throw new Error(`La API respondió con estado ${res.status}`);
        }

        const datos: Producto[] = await res.json();
        setProductos(datos);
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

  function abrirEditar(p: Producto) {
    setError("");
    setConfirmandoId(null);
    setEditandoId(p.ID);
    setForm({
      Nombre: p.Nombre,
      Precio: String(p.Precio),
      Medidas: p.Medidas,
      Genero: normalizarGenero(p.Genero),
      categorias: p.categorias,
      Stock: p.Stock == null ? "" : String(p.Stock),
      Imagen1: p.Imagen1 ?? "",
      Imagen2: p.Imagen2 ?? "",
      Imagen3: p.Imagen3 ?? "",
      Imagen4: p.Imagen4 ?? "",
    });
  }

  function cerrarForm() {
    setEditandoId(null);
    setForm(formVacio);
  }

  async function guardar() {
    try {
      const res = await fetch(`${API}/productos/${editandoId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `La API respondió con estado ${res.status}`);
      }

      setError("");
      cerrarForm();
      setVersion((v) => v + 1);
      onCambio();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  async function cambiarEstado(p: Producto) {
    try {
      const res = await fetch(`${API}/productos/${p.ID}/estado`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ activo: p.Activo === false }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || `La API respondió con estado ${res.status}`);
      }

      setError("");
      setConfirmandoId(null);
      setVersion((v) => v + 1);
      onCambio();
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      }
    }
  }

  if (editandoId !== null) {
    return (
      <main>
        <button onClick={cerrarForm}>← Volver</button>

        <h1>Modificar producto</h1>

        {error && <p>{error}</p>}

        <div>
          <label>Nombre</label>
          <br />
          <input
            value={form.Nombre}
            onChange={(e) => setForm({ ...form, Nombre: e.target.value })}
          />
        </div>

        <div>
          <label>Precio</label>
          <br />
          <input
            type="number"
            step="0.01"
            min="0"
            value={form.Precio}
            onChange={(e) => setForm({ ...form, Precio: e.target.value })}
          />
        </div>

        <div>
          <label>Medidas</label>
          <br />
          <input
            value={form.Medidas}
            onChange={(e) => setForm({ ...form, Medidas: e.target.value })}
          />
        </div>

        <div>
          <label>Género</label>
          <br />
          <select
            value={form.Genero}
            onChange={(e) => setForm({ ...form, Genero: e.target.value })}
          >
            <option value="Mixto">Mixto</option>
            <option value="boy">boy</option>
            <option value="girl">girl</option>
          </select>
        </div>

        <div>
          <label>Categoría</label>
          <br />
          <input
            value={form.categorias}
            onChange={(e) => setForm({ ...form, categorias: e.target.value })}
          />
        </div>

        <div>
          <label>Stock</label>
          <br />
          <input
            type="number"
            min="0"
            value={form.Stock}
            onChange={(e) => setForm({ ...form, Stock: e.target.value })}
          />
        </div>

        <div>
          <label>Imagen 1 (principal)</label>
          <br />
          <input
            placeholder="/img/nombre.png"
            value={form.Imagen1}
            onChange={(e) => setForm({ ...form, Imagen1: e.target.value })}
          />
        </div>

        <div>
          <label>Imagen 2 (opcional)</label>
          <br />
          <input
            placeholder="/img/nombre2.png"
            value={form.Imagen2}
            onChange={(e) => setForm({ ...form, Imagen2: e.target.value })}
          />
        </div>

        <div>
          <label>Imagen 3 (opcional)</label>
          <br />
          <input
            placeholder="/img/nombre3.png"
            value={form.Imagen3}
            onChange={(e) => setForm({ ...form, Imagen3: e.target.value })}
          />
        </div>

        <div>
          <label>Imagen 4 (opcional)</label>
          <br />
          <input
            placeholder="/img/nombre4.png"
            value={form.Imagen4}
            onChange={(e) => setForm({ ...form, Imagen4: e.target.value })}
          />
        </div>

        <button onClick={cerrarForm}>Cancelar</button>
        <button onClick={guardar}>Guardar</button>
      </main>
    );
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Productos</h1>

      {error && <p>{error}</p>}
      {cargando && <p>Cargando...</p>}
      {!cargando && !error && productos.length === 0 && <p>No hay productos cargados.</p>}

      {productos.length > 0 && (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Medidas</th>
              <th>Género</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((p) => (
              <tr key={p.ID}>
                <td>{p.ID}</td>
                <td>{p.Nombre}</td>
                <td>${p.Precio}</td>
                <td>{p.Medidas}</td>
                <td>{p.Genero}</td>
                <td>{p.categorias}</td>
                <td>{p.Stock}</td>
                <td>{p.Activo === false ? "Inactivo" : "Activo"}</td>
                <td>
                  {confirmandoId === p.ID ? (
                    <>
                      <span>
                        ¿{p.Activo === false ? "Activar" : "Desactivar"} este producto?{" "}
                      </span>
                      <button onClick={() => cambiarEstado(p)}>Sí</button>
                      <button onClick={() => setConfirmandoId(null)}>No</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => abrirEditar(p)}>Modificar</button>
                      <button onClick={() => setConfirmandoId(p.ID)}>
                        {p.Activo === false ? "Activar" : "Desactivar"}
                      </button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default MostrarProductos;