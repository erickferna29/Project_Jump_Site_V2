import { useEffect, useState } from "react";
import type { Producto } from "./Interfaces/producto";
import type { Direccion } from "./Interfaces/direccion";

const API = "http://localhost:4000/api";

interface ItemCarrito {
  producto: Producto;
  fechaRenta: Date;
  cantidad: number;
}

interface DireccionValidada extends Direccion {
  esLosMochis: boolean;
}

interface CheckoutProps {
  clienteId: number;
  carrito: ItemCarrito[];
  onIrADirecciones: () => void;
  onPedidoCompletado: () => void;
  onPedidoForaneo: (datos: {
    direccion: Direccion;
    fecha: string;
    hora: string;
  }) => void;
}

function esCodigoPostalLosMochis(cp: string): boolean {
  const num = Number(cp.trim());
  return num >= 81200 && num <= 81296;
}

async function verificarCiudadLosMochis(dir: Direccion): Promise<boolean> {
  // 1. Validación inmediata por C.P. urbano de Los Mochis (81200 - 81296)
  if (esCodigoPostalLosMochis(dir.Codigo_Postal)) {
    return true;
  }

  // 2. Respaldo con Nominatim si el C.P. no está en ese rango
  try {
    const query = encodeURIComponent(
      `${dir.Calle_Numero}, ${dir.Colonia}, ${dir.Codigo_Postal}, Sinaloa, Mexico`
    );
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=1&q=${query}`
    );
    if (!res.ok) return false;

    const resultados = await res.json();
    if (!Array.isArray(resultados) || resultados.length === 0) return false;

    const address = resultados[0].address ?? {};
    const localidad = String(
      address.city || address.town || address.village || address.suburb || ""
    ).toLowerCase();

    return localidad.includes("los mochis");
  } catch {
    return false;
  }
}

export default function Checkout({
  clienteId,
  carrito,
  onIrADirecciones,
  onPedidoCompletado,
  onPedidoForaneo,
}: CheckoutProps) {
  const [direcciones, setDirecciones] = useState<DireccionValidada[]>([]);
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
        const validadas = await Promise.all(
          datos.map(async (d) => ({
            ...d,
            esLosMochis: await verificarCiudadLosMochis(d),
          }))
        );

        if (!cancelado) {
          setDirecciones(validadas);
          if (validadas.length > 0) {
            setDireccionId(validadas[0].ID_Direccion);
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

  const esForaneo = direccionSeleccionada
    ? !direccionSeleccionada.esLosMochis
    : false;

  const subtotal = carrito.reduce(
    (acc, item) => acc + Number(item.producto.Precio) * item.cantidad,
    0
  );

  const envio = 0;
  const total = subtotal + envio;

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!direccionSeleccionada || carrito.length === 0) return;

    if (esForaneo) {
      onPedidoForaneo({
        direccion: direccionSeleccionada,
        fecha,
        hora,
      });
      return;
    }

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
          Envio: 0,
          Total: Number(total.toFixed(2)),
          ID_Cliente: clienteId,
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
    <main className="form_pagina">
      <div className="form_tarjeta checkout_tarjeta">
        <h2>Checkout</h2>

        {cargandoDir ? (
          <p>Cargando direcciones...</p>
        ) : (
          <form onSubmit={manejarSubmit}>
            {direcciones.length === 0 ? (
              <div>
                <p>No tienes direcciones guardadas.</p>
                <button
                  type="button"
                  className="btn_secundario"
                  onClick={onIrADirecciones}
                >
                  Añadir dirección
                </button>
              </div>
            ) : (
              <>
                <label className="form_campo">
                  Dirección de envío
                  <select
                    value={direccionId}
                    onChange={(e) => setDireccionId(Number(e.target.value))}
                  >
                    {direcciones.map((dir) => (
                      <option key={dir.ID_Direccion} value={dir.ID_Direccion}>
                        {dir.Alias} — {dir.Calle_Numero}, {dir.Colonia}, C.P.{" "}
                        {dir.Codigo_Postal} ({dir.esLosMochis ? "Los Mochis" : "Foráneo"})
                      </option>
                    ))}
                  </select>
                </label>
                <button type="button" className="form_link" onClick={onIrADirecciones}>
                  + Añadir otra dirección
                </button>
              </>
            )}

            {esForaneo && (
              <p className="form_mensaje">
                Esta dirección está fuera de Los Mochis. Continúa para contactar
                al gestor de pedidos por WhatsApp.
              </p>
            )}

            <div className="checkout_fila">
              <label className="form_campo">
                Fecha
                <input
                  type="date"
                  value={fecha}
                  onChange={(e) => setFecha(e.target.value)}
                  required
                />
              </label>

              <label className="form_campo">
                Hora
                <input
                  type="time"
                  value={hora}
                  onChange={(e) => setHora(e.target.value)}
                  required
                />
              </label>
            </div>

            <div className="resumen_totales">
              <p>
                <span>Subtotal</span>
                <span>${subtotal.toFixed(2)}</span>
              </p>
              <p>
                <span>Envío</span>
                <span>{envio === 0 ? "Gratis" : `$${Number(envio).toFixed(2)}`}</span>
              </p>
              <p className="resumen_total">
                <span>Total</span>
                <span>${total.toFixed(2)}</span>
              </p>
            </div>

            {errorMsg && <p className="form_mensaje">{errorMsg}</p>}

            <button
              type="submit"
              className="btnComprar"
              disabled={enviando || !direccionSeleccionada || carrito.length === 0}
            >
              {enviando
                ? "Confirmando..."
                : esForaneo
                  ? "Continuar a pedido foráneo"
                  : "Confirmar pedido"}
            </button>
          </form>
        )}
      </div>
    </main>
  );
}