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

const campos: {
  clave: keyof typeof formVacio;
  etiqueta: string;
  tipo?: string;
  paso?: string;
}[] = [
  { clave: "Nombre", etiqueta: "Nombre" },
  { clave: "Precio", etiqueta: "Precio", tipo: "number", paso: "0.01" },
  { clave: "Medidas", etiqueta: "Medidas" },
  { clave: "Genero", etiqueta: "Género", tipo: "select" },
  { clave: "categorias", etiqueta: "Categoría" },
  { clave: "Stock", etiqueta: "Stock", tipo: "number", paso: "1" },
  { clave: "Imagen1", etiqueta: "Imagen 1 (principal)" },
  { clave: "Imagen2", etiqueta: "Imagen 2 (opcional)" },
  { clave: "Imagen3", etiqueta: "Imagen 3 (opcional)" },
  { clave: "Imagen4", etiqueta: "Imagen 4 (opcional)" },
];

function normalizarGenero(genero: string) {
  const g = genero.toLowerCase();
  return g === "boy" || g === "girl" ? g : "Mixto";
}

function rutaImagen(imagen: string): string {
  if (!imagen) return "";
  if (imagen.startsWith("http://") || imagen.startsWith("https://") || imagen.startsWith("/")) {
    return imagen;
  }
  return `/img/${imagen}`;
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
      <main className="form_pagina">
        <div className="form_tarjeta">
          <button type="button" className="form_volver" onClick={cerrarForm}>
            ← Volver
          </button>

          <h2>Modificar producto</h2>

          {error && <p className="form_mensaje">{error}</p>}

          {campos.map(({ clave, etiqueta, tipo, paso }) => (
            <label key={clave} className="form_campo">
              {etiqueta}
              {tipo === "select" ? (
                <select
                  value={form[clave]}
                  onChange={(e) => setForm({ ...form, [clave]: e.target.value })}
                >
                  <option value="Mixto">Mixto</option>
                  <option value="boy">boy</option>
                  <option value="girl">girl</option>
                </select>
              ) : (
                <input
                  type={tipo ?? "text"}
                  step={paso}
                  min={tipo === "number" ? "0" : undefined}
                  value={form[clave]}
                  onChange={(e) => setForm({ ...form, [clave]: e.target.value })}
                />
              )}
            </label>
          ))}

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
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Productos</h1>

      {error && <p className="form_mensaje">{error}</p>}
      {cargando && <p>Cargando...</p>}
      {!cargando && !error && productos.length === 0 && <p>No hay productos cargados.</p>}

      {productos.length > 0 && (
        <div className="lista_filas">
          {productos.map((p) => (
            <div
              key={p.ID}
              className={`fila_producto${p.Activo === false ? " inactivo" : ""}`}
            >
              <img src={rutaImagen(p.Imagen1)} alt={p.Nombre} />

              <div className="fila_info">
                <strong>{p.Nombre}</strong>
                <span>
                  {p.categorias} · {p.Genero} · {p.Medidas}
                </span>
                <span>
                  ${p.Precio} · Stock: {p.Stock ?? "—"}
                </span>
              </div>

              {p.Activo === false && <span className="etiqueta_estado">Inactivo</span>}

              <div className="cuenta_acciones">
                {confirmandoId === p.ID ? (
                  <>
                    <span>¿{p.Activo === false ? "Activar" : "Desactivar"} este producto?</span>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => cambiarEstado(p)}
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
                      onClick={() => setConfirmandoId(p.ID)}
                    >
                      {p.Activo === false ? "Activar" : "Desactivar"}
                    </button>
                    <button
                      type="button"
                      className="btn_secundario"
                      onClick={() => abrirEditar(p)}
                    >
                      Modificar
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default MostrarProductos;