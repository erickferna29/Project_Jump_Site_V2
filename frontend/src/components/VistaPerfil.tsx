import { useState } from "react";

function nivelPassword(password: string): string {
  const tipos = [/[a-z]/, /[A-Z]/, /[0-9]/, /[^a-zA-Z0-9]/].filter((r) =>
    r.test(password)
  ).length;

  if (password.length >= 10 && tipos >= 3) return "Segura";
  if (password.length >= 8 && tipos >= 2) return "Media";
  return "No segura";
}

function VistaPerfil({
  usuario,
  onVolver,
}: {
  usuario: { ID: number; Nombre: string; Num_cel: string; Correo: string };
  onVolver: () => void;
}) {
  const [cambiando, setCambiando] = useState(false);
  const [nueva, setNueva] = useState("");
  const [repetir, setRepetir] = useState("");
  const [mensaje, setMensaje] = useState("");

  function cancelar() {
    setCambiando(false);
    setNueva("");
    setRepetir("");
    setMensaje("");
  }

  async function guardar() {
    if (!nueva) {
      setMensaje("Escribe la nueva contraseña");
      return;
    }

    if (nueva !== repetir) {
      setMensaje("Las contraseñas no coinciden");
      return;
    }

    try {
      const respuesta = await fetch(
        `http://localhost:4000/api/clientes/${usuario.ID}/password`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password: nueva }),
        }
      );

      const datos = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(datos.message || `La API respondio con estado ${respuesta.status}`);
      }

      cancelar();
      setMensaje("Contraseña actualizada");
    } catch (err) {
      if (err instanceof Error) {
        setMensaje(err.message);
      }
    }
  }

  return (
    <main>
      <button onClick={onVolver}>← Volver</button>

      <h1>Tu perfil</h1>
      <p>Nombre: {usuario.Nombre}</p>
      <p>Teléfono: {usuario.Num_cel}</p>
      <p>Correo: {usuario.Correo}</p>

      {mensaje && <p>{mensaje}</p>}

      {!cambiando ? (
        <button onClick={() => setCambiando(true)}>Cambiar contraseña</button>
      ) : (
        <section>
          <h2>Cambiar contraseña</h2>

          <div>
            <label>Nueva contraseña</label>
            <br />
            <input
              type="password"
              value={nueva}
              onChange={(e) => setNueva(e.target.value)}
            />
          </div>

          {nueva && <p>Seguridad: {nivelPassword(nueva)}</p>}

          <div>
            <label>Repetir contraseña</label>
            <br />
            <input
              type="password"
              value={repetir}
              onChange={(e) => setRepetir(e.target.value)}
            />
          </div>

          <button onClick={cancelar}>Cancelar</button>
          <button onClick={guardar}>Guardar</button>
        </section>
      )}
    </main>
  );
}

export default VistaPerfil;