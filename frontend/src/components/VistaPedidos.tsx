import { useEffect, useState } from "react";
import type { Pedido } from "./Interfaces/pedido";

interface PedidoConPago extends Pedido {
  estado_pago?: string | null;
  metodo_pago?: string | null;
  comprobante_url?: string | null;
}

function VistaPedidos({
  clienteId,
  onVolver,
  onCerrarSesion,
  onIrAPagarPedido,
}: {
  clienteId: number;
  onVolver: () => void;
  onCerrarSesion?: () => void;
  onIrAPagarPedido?: (pedido: { Num_Pedido: number; Total: number }) => void;
}) {
  const [pedidos, setPedidos] = useState<PedidoConPago[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarPedidos() {
      try {
        setError("");
        const respuesta = await fetch(
          `http://localhost:4000/api/clientes/${clienteId}/pedidos`,
          { signal: controlador.signal }
        );

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: PedidoConPago[] = await respuesta.json();
        setPedidos(datos);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      }
    }

    cargarPedidos();
    return () => controlador.abort();
  }, [clienteId]);

  return (
    <main>
      <button type="button" onClick={onVolver}>
        ← Volver
      </button>
      {onCerrarSesion && (
        <button type="button" onClick={onCerrarSesion}>
          Cerrar sesión
        </button>
      )}

      <h1>Pedidos</h1>

      {error && <p>No se pudieron cargar los pedidos: {error}</p>}
      {!error && pedidos.length === 0 && <p>Aún no tienes pedidos.</p>}

      {pedidos.map((p) => {
        const estadoPago = p.estado_pago ?? "pendiente";
        const envioNum = Number(p.Envio) || 0;

        return (
          <div key={p.Num_Pedido}>
            <h3>Pedido #{p.Num_Pedido}</h3>
            <p>
              Fecha: {p.Fecha} {p.hora}
            </p>
            <p>Dirección de envío: {p.Direccion_Envio}</p>
            <p>Envío: {envioNum === 0 ? "Gratis" : `$${envioNum}`}</p>
            <p>Total: ${p.Total}</p>
            <p>
              Estado de pago: <strong>{estadoPago}</strong>
            </p>
            {p.metodo_pago && <p>Método de pago: {p.metodo_pago}</p>}

            {onIrAPagarPedido &&
              (estadoPago === "pendiente" || estadoPago === "rechazado") && (
                <button
                  type="button"
                  onClick={() =>
                    onIrAPagarPedido({
                      Num_Pedido: p.Num_Pedido,
                      Total: Number(p.Total),
                    })
                  }
                >
                  {estadoPago === "rechazado"
                    ? "Reenviar comprobante"
                    : "Subir comprobante"}
                </button>
              )}
          </div>
        );
      })}
    </main>
  );
}

export default VistaPedidos;