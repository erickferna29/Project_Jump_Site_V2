import "../styles/Anuncio.css";

function Anuncio({ mensaje }: { mensaje: string }) {
  if (!mensaje) return null;

  return <div className="anuncio">{mensaje}</div>;
}

export default Anuncio;