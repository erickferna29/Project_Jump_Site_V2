import type { ItemCarrito } from "./Interfaces/carrito";

interface PanelCarritoProps {
  items: ItemCarrito[];
  abierto: boolean;
  onToggle: () => void;
  onEliminarItem: (productoId: ProductoId, fechaTimestamp: number) => void;
  onCambiarCantidad: (productoId: ProductoId, fechaTimestamp: number, delta: number) => void;
}

type ProductoId = ItemCarrito["producto"]["ID"];

function rutaImagen(imagen: string): string {
  if (!imagen) return "";
  if (imagen.startsWith("http://") || imagen.startsWith("https://") || imagen.startsWith("/")) {
    return imagen;
  }
  return `/img/${imagen}`;
}

export function PanelCarrito({
  items,
  abierto,
  onToggle,
  onEliminarItem,
  onCambiarCantidad,
}: PanelCarritoProps) {
  const totalArticulos = items.reduce((acc, item) => acc + item.cantidad, 0);
  const totalPrecio = items.reduce(
    (acc, item) => acc + Number(item.producto.Precio) * item.cantidad,
    0
  );

  return (
    <aside className={`panel_carrito_zona ${abierto ? "abierto" : "colapsado"}`}>
      <div className="barra_carrito_superior">
        <button
          type="button"
          className="btn_carrito"
          onClick={onToggle}
          aria-expanded={abierto}
          aria-label="Ver resumen del carrito"
        >
          🛒
          {totalArticulos > 0 && <span className="badge_carrito">{totalArticulos}</span>}
        </button>
      </div>

      {abierto && (
        <div className="resumen_carrito">
          <h3>Resumen de renta</h3>

          {items.length === 0 ? (
            <p className="carrito_vacio">Aún no has agregado elementos.</p>
          ) : (
            <>
              <ul className="lista_carrito">
                {items.map((item) => (
                  <li
                    key={`${item.producto.ID}-${item.fechaRenta.getTime()}`}
                    className="item_carrito"
                  >
                    <img
                      src={rutaImagen(item.producto.Imagen1)}
                      alt={item.producto.Nombre}
                      className="miniatura_carrito"
                    />
                    <div className="item_carrito_info">
                      <strong>{item.producto.Nombre}</strong>
                      <span>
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
                      {item.producto.categorias === "Mobiliario" && (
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
                ))}
              </ul>

              <div className="pie_carrito">
                <div className="total_carrito">
                  <span>Total:</span>
                  <strong>${totalPrecio}</strong>
                </div>
                <button
                  type="button"
                  className="btnConfirmar"
                  onClick={() => {
                    console.log("Enviando rentas:", items);
                  }}
                >
                Rentar
                </button>
              </div>
            </>
          )}
        </div>
      )}
    </aside>
  );
}