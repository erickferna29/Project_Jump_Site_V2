function VistaOfertas({ onVolver }: { onVolver: () => void }) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Ofertas</h1>
    </main>
  );
}

export default VistaOfertas;