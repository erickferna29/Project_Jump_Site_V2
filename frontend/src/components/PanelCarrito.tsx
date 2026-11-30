import type { ItemCarrito } from "./Interfaces/carrito";

type ProductoId = ItemCarrito["producto"]["ID"];

interface PanelCarritoProps {
  items: ItemCarrito[];
  abierto: boolean;
  onEliminarItem: (productoId: ProductoId, fechaTimestamp: number) => void;
  onCambiarCantidad: (productoId: ProductoId, fechaTimestamp: number, delta: number) => void;
  onConfirmarRenta: () => void;
}

function rutaImagen(imagen: string): string {
  if (!imagen) return "";
  if (
    imagen.startsWith("http://") ||
    imagen.startsWith("https://") ||
    imagen.startsWith("/")
  ) {
    return imagen;
  }
  return `/img/${imagen}`;
}

export function PanelCarrito({
  items,
  abierto,
  onEliminarItem,
  onCambiarCantidad,
  onConfirmarRenta,
}: PanelCarritoProps) {
  if (!abierto) return null;

  const totalPrecio = items.reduce(
    (acc, item) => acc + Number(item.producto.Precio) * item.cantidad,
    0
  );

  return (
    <div className="resumen_carrito" onClick={(e) => e.stopPropagation()}>
      <h3>Resumen de renta</h3>

      {items.length === 0 ? (
        <p className="carrito_vacio">Aún no has agregado productos.</p>
      ) : (
        <>
          <ul className="lista_carrito">
            {items.map((item) => {
              const srcImg = rutaImagen(item.producto.Imagen1);
              return (
                <li
                  key={`${item.producto.ID}-${item.fechaRenta.getTime()}`}
                  className="item_carrito"
                >
                  {srcImg ? (
                    <img
                      src={srcImg}
                      alt={item.producto.Nombre}
                      className="miniatura_carrito"
                    />
                  ) : (
                    <div className="miniatura_carrito miniatura_vacia">Sin foto</div>
                  )}

                  <div className="item_carrito_info">
                    <strong>{item.producto.Nombre}</strong>
                    <span className="fecha_item">
                      {item.fechaRenta.toLocaleDateString("es-MX", {
                        day: "2-digit",
                        month: "2-digit",
                        year: "numeric",
                      })}{" "}
                      ·{" "}
                      {item.fechaRenta.toLocaleTimeString("es-MX", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                    <span className="subtotal_item">
                      ${Number(item.producto.Precio) * item.cantidad}
                    </span>

                    {item.producto.categorias?.trim().toLowerCase() === "mobiliario" && (
                      <div className="controles_cantidad">
                        <button
                          type="button"
                          disabled={item.cantidad <= 1}
                          onClick={() =>
                            onCambiarCantidad(item.producto.ID, item.fechaRenta.getTime(), -1)
                          }
                          aria-label={`Disminuir cantidad de ${item.producto.Nombre}`}
                        >
                          -
                        </button>
                        <span>{item.cantidad}</span>
                        <button
                          type="button"
                          disabled={item.cantidad >= Number(item.producto.Stock)}
                          onClick={() =>
                            onCambiarCantidad(item.producto.ID, item.fechaRenta.getTime(), 1)
                          }
                          aria-label={`Aumentar cantidad de ${item.producto.Nombre}`}
                        >
                          +
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    className="btn_quitar_item"
                    onClick={() =>
                      onEliminarItem(item.producto.ID, item.fechaRenta.getTime())
                    }
                    aria-label={`Quitar ${item.producto.Nombre}`}
                  >
                    ✕
                  </button>
                </li>
              );
            })}
          </ul>

          <div className="pie_carrito">
            <div className="total_carrito">
              <span>Total: ${totalPrecio}</span>
            </div>
            <button
              type="button"
              className="btnConfirmar"
              onClick={onConfirmarRenta}
            >
              Confirmar renta
            </button>
          </div>
        </>
      )}
    </div>
  );
}