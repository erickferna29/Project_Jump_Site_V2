import { useEffect, useState } from "react";
import type { Direccion } from "./Interfaces/direccion";

function VistaDirecciones({
  clienteId,
  onVolver,
}: {
  clienteId: number;
  onVolver: () => void;
}) {
  const [direcciones, setDirecciones] = useState<Direccion[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    async function cargarDirecciones() {
      try {
        const respuesta = await fetch(
          `http://localhost:4000/api/clientes/${clienteId}/direcciones`
        );

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: Direccion[] = await respuesta.json();
        setDirecciones(datos);
      } catch (err) {
        if (err instanceof Error) {
          setError(err.message);
        }
      }
    }

    cargarDirecciones();
  }, [clienteId]);

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Direcciones</h1>

      {error && <p>No se pudieron cargar las direcciones: {error}</p>}
      {!error && direcciones.length === 0 && <p>No tienes direcciones guardadas.</p>}

      {direcciones.map((d) => (
        <div key={d.ID_Direccion}>
          <h3>{d.Alias}</h3>
          <p>{d.Calle_Numero}, {d.Colonia}, C.P. {d.Codigo_Postal}</p>
          <p>{d.Tipo_Edificio}</p>
          <p>{d.Detalles}</p>
        </div>
      ))}
    </main>
  );
}

export default VistaDirecciones;