import { useState } from "react";

const imagenes = [
  "/img/Avengers.png",
  "/img/brincolin_lego.jpg",
  "/img/brincolin_princesas1.jpg",
  "/img/Mixto.png",
];

function Slider() {
  const [actual, setActual] = useState(0);

  function anterior() {
    setActual((prev) => (prev === 0 ? imagenes.length - 1 : prev - 1));
  }

  function siguiente() {
    setActual((prev) => (prev === imagenes.length - 1 ? 0 : prev + 1));
  }

  return (
    <div>
      <button onClick={anterior}>❮</button>
      <img src={imagenes[actual]} alt={`Imagen ${actual + 1}`} width={400} />
      <button onClick={siguiente}>❯</button>
    </div>
  );
}

export default Slider;