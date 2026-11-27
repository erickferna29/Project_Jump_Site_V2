function VistaCategoria({ onVolver }: { onVolver: () => void }) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Brincolines</h1>
      <h1>Mobiliario</h1>
      <h1>Equipo de sonido</h1>
    </main>
  );
}

export default VistaCategoria;