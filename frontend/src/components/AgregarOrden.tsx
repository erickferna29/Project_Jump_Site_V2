function AgregarOrden({ onVolver }: { onVolver: () => void }) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Agregar orden</h1>
    </main>
  );
}

export default AgregarOrden;