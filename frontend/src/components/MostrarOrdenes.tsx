import { useEffect, useState } from "react";

interface OrdenAdmin {
  Num_Pedido: number;
  Fecha: string;
  hora: string;
  Direccion_Envio: string;
  Envio: string | number;
  Total: string | number;
  Activo: boolean;
  Cliente: string | null;
  Num_cel: string | null;
}

function MostrarOrdenes({ onVolver }: { onVolver: () => void }) {
  const [ordenes, setOrdenes] = useState<OrdenAdmin[]>([]);
  const [filtro, setFiltro] = useState("todas");
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarOrdenes() {
      try {
        setCargando(true);
        setError("");

        const respuesta = await fetch(
          `http://localhost:4000/api/pedidos?estado=${filtro}`,
          { signal: controlador.signal }
        );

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
        if (!controlador.signal.aborted) setCargando(false);
      }
    }

    cargarOrdenes();
    return () => controlador.abort();
  }, [filtro]);

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Ordenes</h1>

      <label htmlFor="filtro-ordenes">Mostrar: </label>
      <select
        id="filtro-ordenes"
        value={filtro}
        onChange={(e) => setFiltro(e.target.value)}
      >
        <option value="todas">Todas</option>
        <option value="activas">Activas</option>
        <option value="inactivas">Inactivas</option>
      </select>

      {error && <p>No se pudieron cargar las ordenes: {error}</p>}
      {cargando && <p>Cargando...</p>}
      {!cargando && !error && ordenes.length === 0 && <p>No hay ordenes.</p>}

      {ordenes.map((o) => (
        <div key={o.Num_Pedido}>
          <h3>Orden #{o.Num_Pedido}</h3>
          <p>Estado: {o.Activo ? "Activa" : "Inactiva"}</p>
          <p>Cliente: {o.Cliente ?? "Sin cliente"} {o.Num_cel && `(${o.Num_cel})`}</p>
          <p>Fecha: {o.Fecha} {o.hora}</p>
          <p>Dirección de envío: {o.Direccion_Envio}</p>
          <p>Envío: ${o.Envio}</p>
          <p>Total: ${o.Total}</p>
        </div>
      ))}
    </main>
  );
}

export default MostrarOrdenes;