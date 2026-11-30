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
    <main className="form_pagina">
      <div className="form_tarjeta">
        <h2>Pago del Pedido #{numPedido}</h2>
        <p>
          Total a pagar: <strong>${Number(total).toFixed(2)}</strong>
        </p>

        <h3>Datos para depósito o transferencia</h3>
        <div className="pago_datos">
          <p>Banco: BBVA</p>
          <p>CLABE: 012730000000000000</p>
          <p>Concepto: Pedido #{numPedido}</p>
        </div>

        <form onSubmit={enviarComprobante}>
          <label className="form_campo">
            Método de pago
            <select
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
            >
              <option value="Transferencia electrónica">Transferencia electrónica</option>
              <option value="Depósito en efectivo">Depósito en efectivo</option>
            </select>
          </label>

          <label className="form_campo">
            Subir comprobante (imagen o PDF)
            <input
              type="file"
              accept="image/*,application/pdf"
              onChange={manejarArchivo}
            />
          </label>

          {archivoNombre && <p>Archivo seleccionado: {archivoNombre}</p>}
          {error && <p className="form_mensaje">{error}</p>}
          {mensaje && <p className="form_mensaje">{mensaje}</p>}

          <button type="submit" className="btnComprar" disabled={enviando}>
            {enviando ? "Enviando..." : "Enviar comprobante"}
          </button>
          <button type="button" className="form_link" onClick={onVolverPedidos}>
            Subir comprobante después
          </button>
        </form>
      </div>
    </main>
  );
}

export default VistaPagoPedido;