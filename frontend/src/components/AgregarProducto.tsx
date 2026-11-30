import { useState, type FormEvent } from "react";

interface AgregarProductoProps {
  onProductoAgregado?: () => void;
  onVolver?: () => void;
}

function AgregarProducto({ onProductoAgregado, onVolver }: AgregarProductoProps) {
  const [nombre, setNombre] = useState("");
  const [precio, setPrecio] = useState("");
  const [medidas, setMedidas] = useState("");
  const [genero, setGenero] = useState("Mixto");
  const [categorias, setCategorias] = useState("Brincolin");
  const [imagen1, setImagen1] = useState("/img/");
  const [imagen2, setImagen2] = useState("");
  const [imagen3, setImagen3] = useState("");
  const [imagen4, setImagen4] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [enviando, setEnviando] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setMensaje("");
    setError("");
    setEnviando(true);

    try {
      const res = await fetch("http://localhost:4000/api/productos", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          Nombre: nombre,
          Precio: Number(precio),
          Medidas: medidas,
          Genero: genero,
          categorias,
          Imagen1: imagen1,
          Imagen2: imagen2 || "",
          Imagen3: imagen3 || "",
          Imagen4: imagen4 || "",
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "No se pudo agregar el producto");
        return;
      }

      setMensaje(data.message || "Producto agregado con éxito");
      setNombre("");
      setPrecio("");
      setMedidas("");
      setGenero("Mixto");
      setCategorias("Brincolin");
      setImagen1("/img/");
      setImagen2("");
      setImagen3("");
      setImagen4("");

      if (onProductoAgregado) {
        onProductoAgregado();
      }
    } catch {
      setError("Error al conectar con el servidor");
    } finally {
      setEnviando(false);
    }
  };

   return (
    <main className="form_pagina">
      <form className="form_tarjeta" onSubmit={handleSubmit}>
        {onVolver && (
          <button type="button" className="form_volver" onClick={onVolver}>
            ← Volver
          </button>
        )}

        <h2>Agregar producto</h2>

        <label className="form_campo">
          Nombre
          <input
            type="text"
            placeholder="Ej. Brincolin Spider-Man"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Precio
          <input
            type="number"
            step="0.01"
            min="0"
            placeholder="550.00"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Medidas
          <input
            type="text"
            placeholder="Ej. 5 x 4 m"
            value={medidas}
            onChange={(e) => setMedidas(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Género
          <select value={genero} onChange={(e) => setGenero(e.target.value)} required>
            <option value="Mixto">Mixto</option>
            <option value="boy">boy</option>
            <option value="girl">girl</option>
          </select>
        </label>

        <label className="form_campo">
          Categoría
          <input
            type="text"
            placeholder="Ej. Brincolin"
            value={categorias}
            onChange={(e) => setCategorias(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Imagen 1 (principal)
          <input
            type="text"
            placeholder="/img/nombre.png"
            value={imagen1}
            onChange={(e) => setImagen1(e.target.value)}
            required
          />
        </label>

        <label className="form_campo">
          Imagen 2 (opcional)
          <input
            type="text"
            placeholder="/img/nombre2.png"
            value={imagen2}
            onChange={(e) => setImagen2(e.target.value)}
          />
        </label>

        <label className="form_campo">
          Imagen 3 (opcional)
          <input
            type="text"
            placeholder="/img/nombre3.png"
            value={imagen3}
            onChange={(e) => setImagen3(e.target.value)}
          />
        </label>

        <label className="form_campo">
          Imagen 4 (opcional)
          <input
            type="text"
            placeholder="/img/nombre4.png"
            value={imagen4}
            onChange={(e) => setImagen4(e.target.value)}
          />
        </label>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}
        {error && <p className="form_mensaje">{error}</p>}

        <button type="submit" className="btnComprar" disabled={enviando}>
          {enviando ? "Guardando..." : "Guardar producto"}
        </button>
      </form>
    </main>
  );
}

export default AgregarProducto;