function VistaOrdenesAdmin({ onVolver }: { onVolver: () => void }) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Ordenes</h1>
    </main>
  );
}

export default VistaOrdenesAdmin;