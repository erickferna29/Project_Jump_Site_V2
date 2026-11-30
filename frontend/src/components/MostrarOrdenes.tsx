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
    <main>
      <button type="button" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Ordenes</h1>

      <label htmlFor="filtro-ordenes">Mostrar: </label>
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

      {error && <p>No se pudieron cargar o actualizar las ordenes: {error}</p>}
      {cargando && <p>Cargando...</p>}
      {!cargando && !error && ordenes.length === 0 && <p>No hay ordenes.</p>}

      {ordenes.map((o) => {
        const estadoPago = o.estado_pago ?? "pendiente";
        const envioNum = Number(o.Envio) || 0;
        const ocupada = actualizandoId === o.Num_Pedido;

        return (
          <div key={o.Num_Pedido} className="tarjeta_orden_admin">
            <h3>Orden #{o.Num_Pedido}</h3>
            <p>
              Estado de pago: <strong>{estadoPago}</strong>
            </p>
            {o.metodo_pago && <p>Método de pago: {o.metodo_pago}</p>}
            {o.fecha_pago && <p>Fecha de pago: {o.fecha_pago}</p>}
            <p>
              Cliente: {o.Cliente ?? "Sin cliente"} {o.Num_cel && `(${o.Num_cel})`}
            </p>
            <p>
              Fecha: {o.Fecha} {o.hora}
            </p>
            <p>Dirección de envío: {o.Direccion_Envio}</p>
            <p>Envío: {envioNum === 0 ? "Gratis" : `$${envioNum.toFixed(2)}`}</p>
            <p>Total: ${Number(o.Total).toFixed(2)}</p>

            {o.comprobante_url && (
              <div className="comprobante_admin">
                <p>Comprobante:</p>
                {o.comprobante_url.startsWith("data:image") ||
                o.comprobante_url.startsWith("http") ? (
                  <img
                    src={o.comprobante_url}
                    alt={`Comprobante de la orden #${o.Num_Pedido}`}
                    style={{ maxWidth: "240px", display: "block", marginBottom: "8px" }}
                  />
                ) : (
                  <p>Comprobante adjunto registrado</p>
                )}
              </div>
            )}

            <div className="acciones_pago">
              <button
                type="button"
                disabled={ocupada || estadoPago === "pagado"}
                onClick={() => cambiarEstadoPago(o.Num_Pedido, "pagado")}
              >
                {ocupada ? "Guardando..." : "Aprobar pago"}
              </button>

              <button
                type="button"
                disabled={ocupada || estadoPago === "rechazado"}
                onClick={() => cambiarEstadoPago(o.Num_Pedido, "rechazado")}
              >
                {ocupada ? "Guardando..." : "Rechazar pago"}
              </button>
            </div>
          </div>
        );
      })}
    </main>
  );
}

export default MostrarOrdenes;