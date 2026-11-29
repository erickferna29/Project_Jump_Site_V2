import { useEffect, useState } from "react";
import type { Pedido } from "./Interfaces/pedido";

function VistaPedidos({
  clienteId,
  onVolver,
  onCerrarSesion,
}: {
  clienteId: number;
  onVolver: () => void;
  onCerrarSesion?: () => void;
}) {
  const [pedidos, setPedidos] = useState<Pedido[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarPedidos() {
      try {
        const respuesta = await fetch(
          `http://localhost:4000/api/clientes/${clienteId}/pedidos`
        );

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: Pedido[] = await respuesta.json();
        setPedidos(datos);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      }
    }

    cargarPedidos();
  }, [clienteId]);

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>
      {onCerrarSesion && <button onClick={onCerrarSesion}>Cerrar sesión</button>}

      <h1>Pedidos</h1>

      {error && <p>No se pudieron cargar los pedidos: {error}</p>}
      {!error && pedidos.length === 0 && <p>Aún no tienes pedidos.</p>}

      {pedidos.map((p) => (
        <div key={p.Num_Pedido}>
          <h3>Pedido #{p.Num_Pedido}</h3>
          <p>Fecha: {p.Fecha} {p.hora}</p>
          <p>Dirección de envío: {p.Direccion_Envio}</p>
          <p>Envío: {Number(p.Envio) === 0 ? "Gratis" : `$${p.Envio}`}</p>          
          <p>Total: ${p.Total}</p>
        </div>
      ))}
    </main>
  );
}

export default VistaPedidos;