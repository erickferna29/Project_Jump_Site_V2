import { useState } from "react";

const API = "http://localhost:4000/api";
const MAX_BYTES = 5 * 1024 * 1024;

function VistaPagoPedido({
  numPedido,
  total,
  onVolverPedidos,
  onPagoEnviado,
}: {
  numPedido: number;
  total: number;
  onVolverPedidos: () => void;
  onPagoEnviado: () => void;
}) {
  const [metodoPago, setMetodoPago] = useState("Transferencia electrónica");
  const [archivoNombre, setArchivoNombre] = useState("");
  const [comprobanteBase64, setComprobanteBase64] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  function manejarArchivo(e: React.ChangeEvent<HTMLInputElement>) {
    setError("");
    setMensaje("");
    const file = e.target.files?.[0];
    if (!file) {
      setArchivoNombre("");
      setComprobanteBase64("");
      return;
    }

    if (file.size > MAX_BYTES) {
      setError("El archivo supera el límite de 5 MB.");
      e.target.value = "";
      return;
    }

    setArchivoNombre(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setComprobanteBase64(reader.result);
      }
    };
    reader.readAsDataURL(file);
  }

  async function enviarComprobante(e: React.FormEvent) {
    e.preventDefault();
    if (!comprobanteBase64) {
      setError("Selecciona una imagen o PDF del comprobante.");
      return;
    }

    try {
      setEnviando(true);
      setError("");
      setMensaje("");

      const res = await fetch(`${API}/pedidos/${numPedido}/comprobante`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metodo_pago: metodoPago,
          comprobante_url: comprobanteBase64,
        }),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(datos.error || `Error ${res.status} al subir comprobante`);
      }

      setMensaje(datos.message || "Comprobante enviado.");
      onPagoEnviado();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo subir el comprobante"
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <h1>Pago del Pedido #{numPedido}</h1>
      <p>
        Total a pagar: <strong>${Number(total).toFixed(2)}</strong>
      </p>

      <h2>Datos para depósito o transferencia</h2>
      <p>Banco: BBVA</p>
      <p>CLABE: 012730000000000000</p>
      <p>Concepto: Pedido #{numPedido}</p>

      <form onSubmit={enviarComprobante}>
        <label htmlFor="metodo-pago">Método de pago:</label>
        <select
          id="metodo-pago"
          value={metodoPago}
          onChange={(e) => setMetodoPago(e.target.value)}
        >
          <option value="Transferencia electrónica">Transferencia electrónica</option>
          <option value="Depósito en efectivo">Depósito en efectivo</option>
        </select>

        <div>
          <label htmlFor="comprobante-archivo">
            Subir comprobante (imagen o PDF):{" "}
          </label>
          <input
            id="comprobante-archivo"
            type="file"
            accept="image/*,application/pdf"
            onChange={manejarArchivo}
          />
        </div>

        {archivoNombre && <p>Archivo seleccionado: {archivoNombre}</p>}
        {error && <p>{error}</p>}
        {mensaje && <p>{mensaje}</p>}

        <div>
          <button type="submit" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviar comprobante"}
          </button>
          <button type="button" onClick={onVolverPedidos}>
            Subir comprobante después
          </button>
        </div>
      </form>
    </main>
  );
}

export default VistaPagoPedido;