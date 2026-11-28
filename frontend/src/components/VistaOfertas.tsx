import { TarjetaProducto } from "./TarjetaProducto";
import type { Producto } from "./Interfaces/producto";

function VistaOfertas({
  productos,
  onOpen,
  onVolver,
}: {
  productos: Producto[];
  onOpen: (producto: Producto, irARenta?: boolean) => void;
  onVolver: () => void;
}) {
  const menorPrecio = Math.min(...productos.map((p) => Number(p.Precio)));
  const ofertas = productos.filter((p) => Number(p.Precio) === menorPrecio);

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Ofertas</h1>

      <div className="contenedor_productos">
        {ofertas.map((producto) => (
          <TarjetaProducto
            key={producto.ID}
            producto={producto}
            onOpen={onOpen}
          />
        ))}
      </div>
    </main>
  );
}

export default VistaOfertas;