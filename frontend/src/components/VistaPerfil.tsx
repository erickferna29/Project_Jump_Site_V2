function VistaPerfil({
  usuario,
  onVolver,
}: {
  usuario: { Nombre: string; Num_cel: string; Correo: string };
  onVolver: () => void;
}) {
  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Tu perfil</h1>
      <p>Nombre: {usuario.Nombre}</p>
      <p>Teléfono: {usuario.Num_cel}</p>
      <p>Correo: {usuario.Correo}</p>
    </main>
  );
}

export default VistaPerfil;