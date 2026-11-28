interface BarraBusquedaProps {
  texto: string;
  onCambiarTexto: (valor: string) => void;
}

function BarraBusqueda({ texto, onCambiarTexto }: BarraBusquedaProps) {
  return (
    <div>
      <input
        type="text"
        placeholder="Buscar"
        value={texto}
        onChange={(e) => onCambiarTexto(e.target.value)}
      />
      {texto && (
        <button type="button" onClick={() => onCambiarTexto("")}>
          X
        </button>
      )}
    </div>
  );
}

export default BarraBusqueda;