import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./Interfaces/producto";

const ordenCategorias = ["Brincolin", "Juegos", "Mobiliario"];

function VistaCategoria({
  productos,
  onOpen,
  onVolver,
}: {
  productos: Producto[];
  onOpen: (producto: Producto, irARenta?: boolean) => void;
  onVolver: () => void;
}) {
  const posicion = (categoria: string) => {
    const i = ordenCategorias.indexOf(categoria);
    return i === -1 ? ordenCategorias.length : i;
  };

  const categorias = [...new Set(productos.map((p) => p.categorias))].sort(
    (a, b) => posicion(a) - posicion(b)
  );

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      {categorias.map((categoria) => (
        <section key={categoria}>
          <h1>{categoria}</h1>

          <div className="contenedor_productos">
            {productos
              .filter((p) => p.categorias === categoria)
              .map((producto) => (
                <TarjetaProducto
                  key={producto.ID}
                  producto={producto}
                  onOpen={onOpen}
                />
              ))}
          </div>
        </section>
      ))}
    </main>
  );
}

export default VistaCategoria;