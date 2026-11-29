function PanelAdmin({
  onAdministradores,
  onOrdenes,
  onProductos,
  onVolver,
}: {
  onAdministradores: () => void;
  onOrdenes: () => void;
  onProductos: () => void;
  onVolver: () => void;
}) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Panel de Admins</h1>

      <button onClick={onAdministradores}>Administradores</button>
      <button onClick={onOrdenes}>Ordenes</button>
      <button onClick={onProductos}>Productos</button>
    </main>
  );
}

export default PanelAdmin;