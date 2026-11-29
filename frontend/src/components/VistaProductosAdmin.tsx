function VistaProductosAdmin({ onVolver }: { onVolver: () => void }) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Productos</h1>
    </main>
  );
}

export default VistaProductosAdmin;