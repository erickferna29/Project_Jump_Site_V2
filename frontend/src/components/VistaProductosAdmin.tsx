import { useState } from "react";
import MostrarProductos from "./MostrarProductos";
import AgregarProducto from "./AgregarProducto";

function VistaProductosAdmin({
  onVolver,
  onCambio,
}: {
  onVolver: () => void;
  onCambio: () => void;
}) {
  const [seccion, setSeccion] = useState<"menu" | "mostrar" | "agregar">("menu");

  if (seccion === "mostrar") {
    return <MostrarProductos onVolver={() => setSeccion("menu")} onCambio={onCambio} />;
  }

  if (seccion === "agregar") {
    return (
      <AgregarProducto
        onVolver={() => setSeccion("menu")}
        onProductoAgregado={onCambio}
      />
    );
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Productos</h1>

      <button onClick={() => setSeccion("agregar")}>Agregar productos</button>
      <button onClick={() => setSeccion("mostrar")}>Mostrar productos</button>
    </main>
  );
}

export default VistaProductosAdmin;