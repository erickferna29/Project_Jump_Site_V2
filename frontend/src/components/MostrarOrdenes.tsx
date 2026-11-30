import { useCallback, useEffect, useState } from "react";

const API = "http://localhost:4000/api";

interface OrdenAdmin {
  Num_Pedido: number;
  Fecha: string;
  hora: string;
  Direccion_Envio: string;
  Envio: string | number;
  Total: string | number;
  ID_Cliente?: number | null;
  id_admin?: number | null;
  Cliente: string | null;
  Num_cel: string | null;
  estado_pago?: string | null;
  comprobante_url?: string | null;
  metodo_pago?: string | null;
  fecha_pago?: string | null;
}

function esImagen(url: string) {
  return url.startsWith("data:image") || /^https?:\/\//.test(url) || url.startsWith("/");
}

function MostrarOrdenes({ onVolver }: { onVolver: () => void }) {
  const [ordenes, setOrdenes] = useState<OrdenAdmin[]>([]);
  const [filtro, setFiltro] = useState("todas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [actualizandoId, setActualizandoId] = useState<number | null>(null);

  const cargarOrdenes = useCallback(
    async (signal?: AbortSignal) => {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(`${API}/pedidos?estado=${filtro}`, {
          signal,
        });

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: OrdenAdmin[] = await respuesta.json();
        setOrdenes(datos);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!signal?.aborted) setCargando(false);
      }
    },
    [filtro]
  );

  useEffect(() => {
    const controlador = new AbortController();
    cargarOrdenes(controlador.signal);
    return () => controlador.abort();
  }, [cargarOrdenes]);

  async function cambiarEstadoPago(
    numPedido: number,
    nuevoEstado: "pagado" | "rechazado"
  ) {
    try {
      setActualizandoId(numPedido);
      setError("");

      const usuarioGuardado = localStorage.getItem("usuario");
      const admin = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

      const res = await fetch(`${API}/pedidos/${numPedido}/estado-pago`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          estado_pago: nuevoEstado,
          id_admin: admin?.ID ?? null,
        }),
      });

      if (!res.ok) {
        const datos = await res.json().catch(() => ({}));
        throw new Error(datos.error || `Error ${res.status} al actualizar pago`);
      }

      await cargarOrdenes();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo actualizar el estado de pago"
      );
    } finally {
      setActualizandoId(null);
    }
  }

  return (
    <main className="cuenta_pagina">
      <button type="button" className="form_volver" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Ordenes</h1>

      <div className="filtros_orden">
        <label htmlFor="filtro-ordenes">Mostrar:</label>
        <select
          id="filtro-ordenes"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value)}
        >
          <option value="todas">Todas</option>
          <option value="pendientes">Pendientes de pago</option>
          <option value="en_revision">En revisión</option>
          <option value="pagados">Pagadas</option>
          <option value="rechazados">Rechazadas</option>
        </select>
      </div>

      {error && (
        <p className="form_mensaje">
          No se pudieron cargar o actualizar las ordenes: {error}
        </p>
      )}
      {cargando && <p>Cargando...</p>}
      {!cargando && !error && ordenes.length === 0 && <p>No hay ordenes.</p>}

      <div className="cuenta_lista">
        {ordenes.map((o) => {
          const estadoPago = o.estado_pago ?? "pendiente";
          const envioNum = Number(o.Envio) || 0;
          const ocupada = actualizandoId === o.Num_Pedido;

          return (
            <article key={o.Num_Pedido} className="form_tarjeta">
              <h3>Orden #{o.Num_Pedido}</h3>
              <span className="etiqueta_estado">{estadoPago.replace(/_/g, " ")}</span>

              <p>
                Cliente: {o.Cliente ?? "Sin cliente"} {o.Num_cel && `(${o.Num_cel})`}
              </p>
              <p>
                Fecha: {o.Fecha} {o.hora}
              </p>
              <p>Dirección de envío: {o.Direccion_Envio}</p>
              <p>Envío: {envioNum === 0 ? "Gratis" : `$${envioNum}`}</p>
              <p>
                <strong>Total: ${o.Total}</strong>
              </p>
              {o.metodo_pago && <p>Método de pago: {o.metodo_pago}</p>}
              {o.fecha_pago && <p>Fecha de pago: {o.fecha_pago}</p>}

              {o.comprobante_url &&
                (esImagen(o.comprobante_url) ? (
                  <img
                    className="comprobante_img"
                    src={o.comprobante_url}
                    alt={`Comprobante de la orden ${o.Num_Pedido}`}
                  />
                ) : (
                  <p>
                    <a href={o.comprobante_url} target="_blank" rel="noopener noreferrer">
                      Ver comprobante
                    </a>
                  </p>
                ))}

              {o.comprobante_url && estadoPago !== "pagado" && (
                <div className="cuenta_acciones">
                  <button
                    type="button"
                    className="btn_secundario"
                    disabled={ocupada}
                    onClick={() => cambiarEstadoPago(o.Num_Pedido, "pagado")}
                  >
                    Marcar pagado
                  </button>
                  <button
                    type="button"
                    className="btn_secundario"
                    disabled={ocupada}
                    onClick={() => cambiarEstadoPago(o.Num_Pedido, "rechazado")}
                  >
                    Rechazar
                  </button>
                </div>
              )}
            </article>
          );
        })}
      </div>
    </main>
  );
}

export default MostrarOrdenes;