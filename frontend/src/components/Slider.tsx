import { useEffect, useState } from "react";
import "../styles/Style1.css";
import "../styles/carrusel.css";

const imagenes = [
  "/img/Avengers.png",
  "/img/mesita.jpeg",
  "/img/Mixto.png",
];

function Slider() {
  const [actual, setActual] = useState(0);

  useEffect(() => {
    if (imagenes.length <= 1) return;

    const intervalo = window.setInterval(() => {
      setActual((prev) => (prev + 1) % imagenes.length);
    }, 6000); 

    return () => window.clearInterval(intervalo);
  }, []);

  function anterior() {
    setActual((prev) => (prev === 0 ? imagenes.length - 1 : prev - 1));
  }

  function siguiente() {
    setActual((prev) => (prev === imagenes.length - 1 ? 0 : prev + 1));
  }

  return (
    <div className="carrusel_principal">
      <button type="button" onClick={anterior} aria-label="Imagen anterior">
        ❮
      </button>
      <img src={imagenes[actual]} alt={`Imagen ${actual + 1}`} />
      <button type="button" onClick={siguiente} aria-label="Siguiente imagen">
        ❯
      </button>
    </div>
  );
}

export default Slider;