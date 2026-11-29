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
    <div>
      {onVolver && (
        <button type="button" onClick={onVolver}>
          ← Volver
        </button>
      )}

      <h2>Agregar producto</h2>

      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="prod-nombre">Nombre</label>
          <input
            id="prod-nombre"
            type="text"
            placeholder="Ej. Brincolin Spider-Man"
            value={nombre}
            onChange={(e) => setNombre(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prod-precio">Precio</label>
          <input
            id="prod-precio"
            type="number"
            step="0.01"
            min="0"
            placeholder="550.00"
            value={precio}
            onChange={(e) => setPrecio(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prod-medidas">Medidas</label>
          <input
            id="prod-medidas"
            type="text"
            placeholder="Ej. 5 x 4 m"
            value={medidas}
            onChange={(e) => setMedidas(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prod-genero">Género</label>
          <select
            id="prod-genero"
            value={genero}
            onChange={(e) => setGenero(e.target.value)}
            required
          >
            <option value="Mixto">Mixto</option>
            <option value="boy">boy</option>
            <option value="girl">girl</option>
          </select>
        </div>

        <div>
          <label htmlFor="prod-categoria">Categoría</label>
          <input
            id="prod-categoria"
            type="text"
            placeholder="Ej. Brincolin"
            value={categorias}
            onChange={(e) => setCategorias(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prod-img1">Imagen 1 (principal)</label>
          <input
            id="prod-img1"
            type="text"
            placeholder="/img/nombre.png"
            value={imagen1}
            onChange={(e) => setImagen1(e.target.value)}
            required
          />
        </div>

        <div>
          <label htmlFor="prod-img2">Imagen 2 (opcional)</label>
          <input
            id="prod-img2"
            type="text"
            placeholder="/img/nombre2.png"
            value={imagen2}
            onChange={(e) => setImagen2(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="prod-img3">Imagen 3 (opcional)</label>
          <input
            id="prod-img3"
            type="text"
            placeholder="/img/nombre3.png"
            value={imagen3}
            onChange={(e) => setImagen3(e.target.value)}
          />
        </div>

        <div>
          <label htmlFor="prod-img4">Imagen 4 (opcional)</label>
          <input
            id="prod-img4"
            type="text"
            placeholder="/img/nombre4.png"
            value={imagen4}
            onChange={(e) => setImagen4(e.target.value)}
          />
        </div>

        <button type="submit" disabled={enviando}>
          {enviando ? "Guardando..." : "Guardar producto"}
        </button>
      </form>

      {mensaje && <p>{mensaje}</p>}
      {error && <p>{error}</p>}
    </div>
  );
}

export default AgregarProducto;