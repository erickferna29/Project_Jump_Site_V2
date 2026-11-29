import type { Producto } from "./Interfaces/producto";

interface VistaProductosAdminProps {
  productos?: Producto[];
  onVolver: () => void;
}

function VistaProductosAdmin({
  productos = [],
  onVolver,
}: VistaProductosAdminProps) {
  return (
    <main>
      <button type="button" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Productos</h1>

      {productos.length === 0 ? (
        <p>No hay productos cargados.</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Nombre</th>
              <th>Precio</th>
              <th>Medidas</th>
              <th>Género</th>
              <th>Categoría</th>
            </tr>
          </thead>
          <tbody>
            {productos.map((prod) => (
              <tr key={prod.ID}>
                <td>{prod.ID}</td>
                <td>{prod.Nombre}</td>
                <td>${prod.Precio}</td>
                <td>{prod.Medidas}</td>
                <td>{prod.Genero}</td>
                <td>{prod.categorias}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default VistaProductosAdmin;