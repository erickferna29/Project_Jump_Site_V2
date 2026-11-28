import { useEffect, useState } from "react";
import type { Producto } from "./Interfaces/producto";
import type { Direccion } from "./Interfaces/direccion";

const API = "http://localhost:4000/api";

// Coordenadas base en Los Mochis, Sinaloa (ajusta a la ubicación exacta de tu bodega/local)
const BASE_LAT = 25.790466;
const BASE_LNG = -108.985886;
const RADIO_MAXIMO_KM = 3;
const COSTO_ENVIO_EXTRA = 100;

interface ItemCarrito {
  producto: Producto;
  fechaRenta: Date;
  cantidad: number;
}

interface DireccionConDistancia extends Direccion {
  distanciaKm: number;
}

interface CheckoutProps {
  clienteId: number;
  carrito: ItemCarrito[];
  onIrADirecciones: () => void;
  onVolver: () => void;
  onPedidoCompletado: () => void;
}

function calcularDistanciaKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function obtenerDistanciaDireccion(dir: Direccion): Promise<number> {
  try {
    const query = encodeURIComponent(
      `${dir.Calle_Numero}, ${dir.Colonia}, ${dir.Codigo_Postal}, Los Mochis, Sinaloa, Mexico`
    );
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${query}`
    );
    if (!res.ok) return 0;
    const resultados = await res.json();
    if (!Array.isArray(resultados) || resultados.length === 0) return 0;

    const lat = Number(resultados[0].lat);
    const lon = Number(resultados[0].lon);
    if (Number.isNaN(lat) || Number.isNaN(lon)) return 0;

    return calcularDistanciaKm(BASE_LAT, BASE_LNG, lat, lon);
  } catch {
    return 0;
  }
}

export default function Checkout({
  clienteId,
  carrito,
  onIrADirecciones,
  onVolver,
  onPedidoCompletado,
}: CheckoutProps) {
  const [direcciones, setDirecciones] = useState<DireccionConDistancia[]>([]);
  const [direccionId, setDireccionId] = useState<number | "">("");
  const [cargandoDir, setCargandoDir] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const fechaInicial = carrito[0]?.fechaRenta ?? new Date();
  const [fecha, setFecha] = useState(fechaInicial.toISOString().split("T")[0]);
  const [hora, setHora] = useState(fechaInicial.toTimeString().slice(0, 5));

  useEffect(() => {
    let cancelado = false;

    async function cargarDirecciones() {
      try {
        setCargandoDir(true);
        setErrorMsg("");

        const respuesta = await fetch(`${API}/clientes/${clienteId}/direcciones`);
        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: Direccion[] = await respuesta.json();
        const conDistancias = await Promise.all(
          datos.map(async (d) => ({
            ...d,
            distanciaKm: await obtenerDistanciaDireccion(d),
          }))
        );

        if (!cancelado) {
          setDirecciones(conDistancias);
          if (conDistancias.length > 0) {
            setDireccionId(conDistancias[0].ID_Direccion);
          }
        }
      } catch (err) {
        if (!cancelado) {
          setDirecciones([]);
          setErrorMsg(
            err instanceof Error ? err.message : "No se pudieron cargar las direcciones"
          );
        }
      } finally {
        if (!cancelado) setCargandoDir(false);
      }
    }

    cargarDirecciones();
    return () => {
      cancelado = true;
    };
  }, [clienteId]);

  const direccionSeleccionada = direcciones.find(
    (d) => d.ID_Direccion === Number(direccionId)
  );

  const fueraDeRango = direccionSeleccionada
    ? direccionSeleccionada.distanciaKm > RADIO_MAXIMO_KM
    : false;

  const subtotal = carrito.reduce(
    (acc, item) => acc + Number(item.producto.Precio) * item.cantidad,
    0
  );

  const envio = !direccionSeleccionada
    ? 0
    : fueraDeRango
      ? COSTO_ENVIO_EXTRA
      : 0;

  const total = subtotal + envio;

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!direccionSeleccionada || fueraDeRango || carrito.length === 0) return;

    try {
      setEnviando(true);
      setErrorMsg("");

      const direccionTexto = [
        direccionSeleccionada.Alias,
        direccionSeleccionada.Calle_Numero,
        direccionSeleccionada.Colonia,
        `C.P. ${direccionSeleccionada.Codigo_Postal}`,
        direccionSeleccionada.Tipo_Edificio,
        direccionSeleccionada.Detalles,
      ]
        .filter(Boolean)
        .join(", ");

      const respuesta = await fetch(`${API}/pedidos`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Fecha: fecha,
          hora: `${hora}:00`,
          Direccion_Envio: direccionTexto,
          Envio: Number(envio.toFixed(2)),
          Total: Number(total.toFixed(2)),
          ID_Cliente: clienteId,
          items: carrito.map((item) => ({
            id_producto: item.producto.ID,
            cantidad: item.cantidad,
            fechaRenta: item.fechaRenta,
          })),
        }),
      });

      if (!respuesta.ok) {
        const datos = await respuesta.json().catch(() => ({}));
        throw new Error(datos.error || `La API respondió con estado ${respuesta.status}`);
      }

      onPedidoCompletado();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Error al confirmar el pedido");
    } finally {
      setEnviando(false);
    }
  }

  return (
    <section className="checkout_vista">
      <button type="button" onClick={onVolver}>
        ← Volver al catálogo
      </button>

      <h2>Checkout</h2>

      {cargandoDir ? (
        <p>Cargando direcciones...</p>
      ) : (
        <form onSubmit={manejarSubmit}>
          <div>
            <label htmlFor="direccion">Dirección de envío:</label>
            {direcciones.length === 0 ? (
              <div>
                <p>No tienes direcciones guardadas.</p>
                <button type="button" onClick={onIrADirecciones}>
                  Añadir dirección
                </button>
              </div>
            ) : (
              <>
                <select
                  id="direccion"
                  value={direccionId}
                  onChange={(e) => setDireccionId(Number(e.target.value))}
                >
                  {direcciones.map((dir) => (
                    <option key={dir.ID_Direccion} value={dir.ID_Direccion}>
                      {dir.Alias} — {dir.Calle_Numero}, {dir.Colonia}, C.P.{" "}
                      {dir.Codigo_Postal} ({dir.distanciaKm.toFixed(1)} km)
                    </option>
                  ))}
                </select>
                <button type="button" onClick={onIrADirecciones}>
                  Añadir otra dirección
                </button>
              </>
            )}
          </div>

          {fueraDeRango && (
            <p className="error_envio">
              Esta dirección está a más de {RADIO_MAXIMO_KM} km a la redonda desde
              Los Mochis. Solo se permiten entregas dentro de {RADIO_MAXIMO_KM} km.
            </p>
          )}

          <div>
            <label htmlFor="fecha-renta">Fecha:</label>
            <input
              id="fecha-renta"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />

            <label htmlFor="hora-renta">Hora:</label>
            <input
              id="hora-renta"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              required
            />
          </div>

          <div className="resumen_totales">
            <p>Subtotal: ${subtotal.toFixed(2)}</p>
            <p>Envío: ${envio.toFixed(2)}</p>
            <strong>Total: ${total.toFixed(2)}</strong>
          </div>

          {errorMsg && <p>{errorMsg}</p>}

          <button
            type="submit"
            disabled={
              enviando || !direccionSeleccionada || fueraDeRango || carrito.length === 0
            }
          >
            {enviando ? "Confirmando..." : "Confirmar pedido"}
          </button>
        </form>
      )}
    </section>
  );
}