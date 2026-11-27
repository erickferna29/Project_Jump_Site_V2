import { useEffect, useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale/es";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/Style1.css";
import type { Producto } from "./Interfaces/producto";

registerLocale("es", es);

interface DetalleProductoProps {
  producto: Producto;
  irARenta: boolean;
  onClose: () => void;
  onAgregarAlCarrito: (producto: Producto, fechaRenta: Date) => void;}

function rutaImagen(imagen: string): string {
  if (!imagen){ 
    return "";
  }
  if (imagen.startsWith("http://") || imagen.startsWith("https://") || imagen.startsWith("/")) {
    return imagen;
  }
  return `/img/${imagen}`;
}

export function DetalleProducto({
  producto,
  irARenta,
  onClose,
  onAgregarAlCarrito,
}: DetalleProductoProps) {
  const imagenes = [
    producto.Imagen1,
    producto.Imagen2,
    producto.Imagen3,
    producto.Imagen4,
  ].filter(Boolean);

  const [imagenActual, setImagenActual] = useState(0);
  const [fechaRenta, setFechaRenta] = useState<Date | null>(null);
  const [mostrarRenta, setMostrarRenta] = useState(irARenta);

  useEffect(() => {
    setImagenActual(0);
    setMostrarRenta(irARenta);
  }, [producto.ID, irARenta]);

  function cambiarImagen(direccion: number) {
    if (imagenes.length === 0){ 
      return;
    }
    setImagenActual((actual) => (actual + direccion + imagenes.length) % imagenes.length);
  }

  function agregarCarrito() {
    if (!fechaRenta) {
      return
    };

    onAgregarAlCarrito(producto, fechaRenta);
    onClose();

    alert("El producto se agrego al carrito");
    onClose();
  }

  return (
    <div className="modal_fondo" onClick={onClose}>
      <section
        className="detalle_producto"
        role="dialog"
        aria-modal="true"
        aria-label={`Detalle de ${producto.Nombre}`}
        onClick={(e) => e.stopPropagation()}
      >
        <button className="cerrar_modal" type="button" onClick={onClose} aria-label="Cerrar">
          ✕
        </button>

        {/* columna izquierda imagen*/}
        <div className="columna_imagen">
          <div className="carruselProd">
            <button type="button" onClick={() => cambiarImagen(-1)} disabled={imagenes.length < 2}>
              ❮
            </button>

            {imagenes.length > 0 ? (
              <img
                src={rutaImagen(imagenes[imagenActual])}
                alt={`${producto.Nombre}, imagen ${imagenActual + 1}`}
              />
            ) : (
              <div className="imagen_vacia">Sin imagenes disponibles</div>
            )}

            <button type="button" onClick={() => cambiarImagen(1)} disabled={imagenes.length < 2}>
              ❯
            </button>
          </div>

          <p className="contador_imagen">
            {imagenes.length ? `Imagen ${imagenActual + 1} de ${imagenes.length}` : "Sin imagenes"}
          </p>
        </div>

        {/*informacion, calendario y bototn rentar*/}
        <div className="detalle_informacion">
          <h2>{producto.Nombre}</h2>
          <h3 className="precio">${producto.Precio}</h3>
          <p><strong>Medidas:</strong> {producto.Medidas}</p>
          <p><strong>Categoría:</strong> {producto.categorias}</p>

            <div className="selector_renta">
              <h3>Seleccione fecha y hora de renta para Verificar Disponibilidad</h3>

              <div
                className="contenedor_calendario"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
              >
                <DatePicker
                  selected={fechaRenta}
                  onChange={(date: Date | null) => setFechaRenta(date)}
                  inline
                  showTimeSelect
                  timeFormat="HH:mm"
                  timeIntervals={30}
                  timeCaption="Hora"
                  locale="es"
                  minDate={new Date()}
                />
              </div>

              <button
                type="button"
                className="btnAgregarCarrito"
                disabled={!fechaRenta}
                onClick={agregarCarrito}
              >
                Agregar Carrito
              </button>
            </div>
        </div>
      </section>
    </div>
  );
}