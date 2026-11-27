import { useEffect, useState } from "react";
import type { Producto } from "./Interfaces/producto";

interface DetalleProductoProps {
  producto: Producto;
  irARenta: boolean;
  onClose: () => void;
}

function rutaImagen(imagen: string): string {
  if (!imagen) return "";
  if (imagen.startsWith("http://") || imagen.startsWith("https://") || imagen.startsWith("/")) {
    return imagen;
  }
  return `/img/${imagen}`;
}

export function DetalleProducto({
  producto,
  irARenta,
  onClose,
}: DetalleProductoProps) {
  const imagenes = [
    producto.Imagen1,
    producto.Imagen2,
    producto.Imagen3,
    producto.Imagen4,
  ].filter(Boolean);

  const [imagenActual, setImagenActual] = useState(0);
  const [fechaRenta, setFechaRenta] = useState("");
  const [mostrarRenta, setMostrarRenta] = useState(irARenta);

  useEffect(() => {
    setImagenActual(0);
    setFechaRenta("");
    setMostrarRenta(irARenta);
  }, [producto.ID, irARenta]);

  function cambiarImagen(direccion: number) {
    if (imagenes.length === 0) return;
    setImagenActual((actual) => (actual + direccion + imagenes.length) % imagenes.length);
  }

  function confirmarRenta() {
    if (!fechaRenta){ 
      return
    };

    // Aquí conectarás el POST de tu API para registrar la renta.
    alert(`Solicitud de renta: ${producto.Nombre}\nFecha: ${fechaRenta}`);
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

        <div className="carruselProd">
          <button type="button"  onClick={() => cambiarImagen(-1)} disabled={imagenes.length < 2}>
            ❮
          </button>

          {imagenes.length > 0 ? (
            <img src={rutaImagen(imagenes[imagenActual])} alt={`${producto.Nombre}, imagen ${imagenActual + 1}`} />
          ) : (
            <div className="imagen_vacia">Sin imágenes disponibles</div>
          )}

          <button type="button" onClick={() => cambiarImagen(1)} disabled={imagenes.length < 2}>
            ❯
          </button>
        </div>

        <p className="contador_imagen">
          {imagenes.length ? `Imagen ${imagenActual + 1} de ${imagenes.length}` : "Sin imágenes"}
        </p>

        <div className="detalle_informacion">
          <h2>{producto.Nombre}</h2>
          <h3 className="precio">${producto.Precio}</h3>
          <p><strong>Medidas:</strong> {producto.Medidas}</p>
          <p><strong>Categoría:</strong> {producto.categorias}</p>

          {!mostrarRenta ? (
            <button type="button" className="btnComprar" onClick={() => setMostrarRenta(true)}>
              Rentar
            </button>
          ) : (
            <div className="selector_renta">
              <h3>Selecciona fecha y hora de renta</h3>
              <DatePicker 
              selected={fechaEvento} 
              onChange={(date) => setFechaEvento(date)} 
              inline 
              minDate={new Date()}
              />
              <button type="button" disabled={!fechaRenta} onClick={confirmarRenta}>
                Confirmar renta
              </button>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
