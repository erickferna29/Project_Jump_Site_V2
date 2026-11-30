import { useEffect, useState } from "react";
import DatePicker, { registerLocale } from "react-datepicker";
import { es } from "date-fns/locale/es";
import "react-datepicker/dist/react-datepicker.css";
import "../styles/Style1.css";
import "../styles/BarraSup.css";
import type { Producto } from "./Interfaces/producto";

registerLocale("es", es);

interface DetalleProductoProps {
  producto: Producto;
  irARenta: boolean;
  onClose: () => void;
  onAgregarAlCarrito: (producto: Producto, fechaRenta: Date) => void;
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

export function DetalleProducto({
  producto,
  irARenta,
  onClose,
  onAgregarAlCarrito,
}: DetalleProductoProps) {
  const candidatas = [
    producto.Imagen1,
    producto.Imagen2,
    producto.Imagen3,
    producto.Imagen4,
  ]
    .map((img) => (typeof img === "string" ? img.trim() : ""))
    .filter(
      (img) =>
        img.length > 0 &&
        img.toLowerCase() !== "null" &&
        img.toLowerCase() !== "undefined"
    );

  const [imagenesFuncionando, setImagenesFuncionando] = useState<string[]>([]);
  const [indiceImagen, setIndiceImagen] = useState(0);
  const [fechaRenta, setFechaRenta] = useState<Date | null>(null);
  const [, setMostrarRenta] = useState(irARenta);

  useEffect(() => {
    setImagenesFuncionando([]);
    setIndiceImagen(0);
    setFechaRenta(null);
    setMostrarRenta(irARenta);
  }, [producto.ID, irARenta]);

  function marcarCargada(url: string) {
    setImagenesFuncionando((prev) => {
      if (prev.includes(url)) return prev;
      return candidatas.filter((c) => prev.includes(c) || c === url);
    });
  }

  function marcarFallida(url: string) {
    setImagenesFuncionando((prev) => prev.filter((c) => c !== url));
  }

  const indiceSeguro =
    imagenesFuncionando.length === 0
      ? 0
      : Math.min(indiceImagen, imagenesFuncionando.length - 1);
  const imagenActual = imagenesFuncionando[indiceSeguro] ?? "";
  const puedeAlternar = imagenesFuncionando.length > 1;

  function cambiarImagen(direccion: number) {
    if (!puedeAlternar) return;
    setIndiceImagen(
      (actual) =>
        (actual + direccion + imagenesFuncionando.length) %
        imagenesFuncionando.length
    );
  }

  function agregarCarrito() {
    if (!fechaRenta) return;
    onAgregarAlCarrito(producto, fechaRenta);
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
        <button
          className="cerrar_modal"
          type="button"
          onClick={onClose}
          aria-label="Cerrar"
        >
          ✕
        </button>

        {/* Verificación silenciosa de qué imágenes cargan de verdad */}
        <div style={{ display: "none" }} aria-hidden="true">
          {candidatas.map((img) => (
            <img
              key={img}
              src={rutaImagen(img)}
              alt=""
              onLoad={() => marcarCargada(img)}
              onError={() => marcarFallida(img)}
            />
          ))}
        </div>

        {/* Nombre centrado arriba en todo el modal */}
        <div className="encabezado_detalle">
          <h2>{producto.Nombre}</h2>
        </div>

        {/* Columna izquierda imagen */}
        <div className="columna_imagen">
          <div className="carruselProd">
            {puedeAlternar && (
              <button
                type="button"
                onClick={() => cambiarImagen(-1)}
                aria-label="Imagen anterior"
              >
                ❮
              </button>
            )}

            {imagenActual ? (
              <img
                src={rutaImagen(imagenActual)}
                alt={`${producto.Nombre}, imagen ${indiceSeguro + 1}`}
              />
            ) : (
              <div className="imagen_vacia">Sin imagenes disponibles</div>
            )}

            {puedeAlternar && (
              <button
                type="button"
                onClick={() => cambiarImagen(1)}
                aria-label="Siguiente imagen"
              >
                ❯
              </button>
            )}
          </div>

          <p className="contador_imagen">
            {imagenesFuncionando.length > 0
              ? `Imagen ${indiceSeguro + 1} de ${imagenesFuncionando.length}`
              : "Sin imagenes"}
          </p>
        </div>

        {/* Columna derecha: datos, calendario y botón */}
        <div className="detalle_informacion">
          <h3 className="precio">${producto.Precio}</h3>
          <p>
            <strong>Medidas:</strong> {producto.Medidas}
          </p>
          <p>
            <strong>Categoría:</strong> {producto.categorias}
          </p>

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
              className="btnComprar"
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