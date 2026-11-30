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
}: {
  usuario: { ID: number; Nombre: string; Num_cel: string; Correo: string };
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
    <main className="form_pagina">
      <div className="form_tarjeta">

        <h2>Tu perfil</h2>
        <p><strong>Nombre:</strong> {usuario.Nombre}</p>
        <p><strong>Teléfono:</strong> {usuario.Num_cel}</p>
        <p><strong>Correo:</strong> {usuario.Correo}</p>

        {mensaje && <p className="form_mensaje">{mensaje}</p>}

        {!cambiando ? (
          <button
            type="button"
            className="btnComprar"
            onClick={() => setCambiando(true)}
          >
            Cambiar contraseña
          </button>
        ) : (
          <section>
            <h3>Cambiar contraseña</h3>

            <label className="form_campo">
              Nueva contraseña
              <input
                type="password"
                value={nueva}
                onChange={(e) => setNueva(e.target.value)}
              />
            </label>

            {nueva && <p className="form_nivel">Seguridad: {nivelPassword(nueva)}</p>}

            <label className="form_campo">
              Repetir contraseña
              <input
                type="password"
                value={repetir}
                onChange={(e) => setRepetir(e.target.value)}
              />
            </label>

            <button type="button" className="btnComprar" onClick={guardar}>
              Guardar
            </button>
            <button type="button" className="form_link" onClick={cancelar}>
              Cancelar
            </button>
          </section>
        )}
      </div>
    </main>
  );
}

export default VistaPerfil;