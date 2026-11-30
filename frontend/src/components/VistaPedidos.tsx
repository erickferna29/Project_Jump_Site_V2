import { useEffect, useState } from "react";
import type { Pedido } from "./Interfaces/pedido";

interface PedidoConPago extends Pedido {
  estado_pago?: string | null;
  metodo_pago?: string | null;
  comprobante_url?: string | null;
}

function VistaPedidos({
  clienteId,
  onCerrarSesion,
  onIrAPagarPedido,
}: {
  clienteId: number;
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
    <main className="cuenta_pagina">
      <h1>Pedidos</h1>

      {error && (
        <p className="form_mensaje">No se pudieron cargar los pedidos: {error}</p>
      )}
      {!error && pedidos.length === 0 && <p>Aún no tienes pedidos.</p>}

      <div className="cuenta_lista">
        {pedidos.map((p) => {
          const estadoPago = p.estado_pago ?? "pendiente";
          const envioNum = Number(p.Envio) || 0;

          return (
            <article key={p.Num_Pedido} className="form_tarjeta">
              <h3>Pedido #{p.Num_Pedido}</h3>
              <span className="etiqueta_estado">{estadoPago}</span>

              <p>
                Fecha: {p.Fecha} {p.hora}
              </p>
              <p>Dirección de envío: {p.Direccion_Envio}</p>
              <p>Envío: {envioNum === 0 ? "Gratis" : `$${envioNum}`}</p>
              <p>
                <strong>Total: ${p.Total}</strong>
              </p>
              {p.metodo_pago && <p>Método de pago: {p.metodo_pago}</p>}

              {onIrAPagarPedido &&
                (estadoPago === "pendiente" || estadoPago === "rechazado") && (
                  <button
                    type="button"
                    className="btnComprar"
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
            </article>
          );
        })}
      </div>

      {onCerrarSesion && (
        <button type="button" className="btn_secundario" onClick={onCerrarSesion}>
          Cerrar sesión
        </button>
      )}
    </main>
  );
}

export default VistaPedidos;