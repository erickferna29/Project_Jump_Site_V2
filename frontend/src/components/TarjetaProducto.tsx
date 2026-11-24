import type { Producto } from "./Interfaces/producto";

interface TarjetaProductoProps {
  producto: Producto;
  onOpen: (producto: Producto, irARenta?: boolean) => void;
}

function rutaImagen(imagen: string): string {
  if (!imagen) return "";
  if (imagen.startsWith("http://") || imagen.startsWith("https://") || imagen.startsWith("/")) {
    return imagen;
  }
  return `/img/${imagen}`;
}

export function TarjetaProducto({ producto, onOpen }: TarjetaProductoProps) {
  return (
    <article
      className="tarjeta_producto"
      onClick={() => onOpen(producto, false)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onOpen(producto, false);
      }}
    >
      <img
        src={rutaImagen(producto.Imagen1)}
        alt={producto.Nombre}
        className="imagen_producto"
      />

      <div className="informacion_producto">
        <h3>{producto.Nombre}</h3>
        <p className="precio">${producto.Precio}</p>
        <p>{producto.categorias}</p>

        <button type="button" className="btnComprar"
          onClick={(e) => {
            e.stopPropagation();
            onOpen(producto, true);
          }}
        >
          Rentar
        </button>
      </div>
    </article>
  );
}
