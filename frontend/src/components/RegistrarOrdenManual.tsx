import { useEffect, useState } from "react";
import type { Producto } from "./Interfaces/producto";

const API = "http://localhost:4000/api";

interface ClienteItem {
  ID: number;
  Nombre: string;
  Num_cel?: string | null;
  Correo?: string | null;
  Direccion?: string | null;
}

interface LineaProducto {
  ID_Producto: number;
  Cantidad: number;
}

function RegistrarOrdenManual({
  onVolver,
  onOrdenCreada,
}: {
  onVolver: () => void;
  onOrdenCreada?: () => void;
}) {
  const [clientes, setClientes] = useState<ClienteItem[]>([]);
  const [productos, setProductos] = useState<Producto[]>([]);
  const [clienteId, setClienteId] = useState<string>("");
  const [fecha, setFecha] = useState<string>("");
  const [hora, setHora] = useState<string>("12:00");
  const [direccionEnvio, setDireccionEnvio] = useState<string>("");
  const [envio, setEnvio] = useState<string>("0");
  const [totalManual, setTotalManual] = useState<string>("");
  const [usarTotalManual, setUsarTotalManual] = useState<boolean>(false);
  const [estadoPago, setEstadoPago] = useState<string>("pagado");
  const [metodoPago, setMetodoPago] = useState<string>("WhatsApp / Efectivo");
  const [lineas, setLineas] = useState<LineaProducto[]>([
    { ID_Producto: 0, Cantidad: 1 },
  ]);

  const [cargandoDatos, setCargandoDatos] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarCatalogos() {
      try {
        setCargandoDatos(true);
        setError("");

        const [resClientes, resProductos] = await Promise.all([
          fetch(`${API}/clientes`, { signal: controlador.signal }),
          fetch(`${API}/datos?orden=nombre_asc`, { signal: controlador.signal }),
        ]);

        if (!resClientes.ok || !resProductos.ok) {
          throw new Error("No se pudieron cargar clientes o productos");
        }

        const datosClientes: ClienteItem[] = await resClientes.json();
        const datosProductos: Producto[] = await resProductos.json();

        setClientes(datosClientes);
        setProductos(datosProductos);

        if (datosClientes.length > 0) {
          setClienteId(String(datosClientes[0].ID));
          if (datosClientes[0].Direccion) {
            setDireccionEnvio(datosClientes[0].Direccion);
          }
        }
        if (datosProductos.length > 0) {
          setLineas([{ ID_Producto: Number(datosProductos[0].ID), Cantidad: 1 }]);
        }
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controlador.signal.aborted) setCargandoDatos(false);
      }
    }

    cargarCatalogos();
    return () => controlador.abort();
  }, []);

  function manejarCambioCliente(nuevoId: string) {
    setClienteId(nuevoId);
    const encontrado = clientes.find((c) => String(c.ID) === nuevoId);
    if (encontrado?.Direccion) {
      setDireccionEnvio(encontrado.Direccion);
    }
  }

  function agregarLinea() {
    const defaultId = productos.length > 0 ? Number(productos[0].ID) : 0;
    setLineas((prev) => [...prev, { ID_Producto: defaultId, Cantidad: 1 }]);
  }

  function quitarLinea(index: number) {
    setLineas((prev) => prev.filter((_, i) => i !== index));
  }

  function actualizarLinea(index: number, campo: keyof LineaProducto, valor: number) {
    setLineas((prev) =>
      prev.map((linea, i) =>
        i === index ? { ...linea, [campo]: Math.max(1, valor) } : linea
      )
    );
  }

  const subtotalCalculado = lineas.reduce((acc, linea) => {
    const prod = productos.find((p) => Number(p.ID) === Number(linea.ID_Producto));
    const precio = prod ? Number(prod.Precio) || 0 : 0;
    return acc + precio * (Number(linea.Cantidad) || 1);
  }, 0);

  const totalCalculado = subtotalCalculado + (Number(envio) || 0);
  const totalFinal = usarTotalManual && totalManual !== "" ? Number(totalManual) : totalCalculado;

  async function manejarSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setMensaje("");

    if (!clienteId || !fecha || !hora || !direccionEnvio.trim()) {
      setError("Completa cliente, fecha, hora y dirección de envío.");
      return;
    }

    const itemsValidos = lineas.filter((l) => Number(l.ID_Producto) > 0);
    if (itemsValidos.length === 0) {
      setError("Selecciona al menos un producto.");
      return;
    }

    try {
      setEnviando(true);
      const usuarioGuardado = localStorage.getItem("usuario");
      const admin = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;

      const res = await fetch(`${API}/admin/pedidos-manuales`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          Fecha: fecha,
          hora,
          Direccion_Envio: direccionEnvio.trim(),
          Envio: Number(envio) || 0,
          Total: Number(totalFinal) || 0,
          ID_Cliente: Number(clienteId),
          id_admin: admin?.ID ?? null,
          estado_pago: estadoPago,
          metodo_pago: metodoPago,
          items: itemsValidos,
        }),
      });

      const datos = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(datos.error || `Error ${res.status} al registrar orden manual`);
      }

      setMensaje(`Orden manual #${datos.pedido?.Num_Pedido ?? ""} registrada con éxito.`);
      if (onOrdenCreada) {
        onOrdenCreada();
      }
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No se pudo registrar la orden manual"
      );
    } finally {
      setEnviando(false);
    }
  }

  return (
    <main>
      <button type="button" onClick={onVolver}>
        ← Volver
      </button>

      <h1>Registrar Orden Manual (Admin)</h1>
      <p>Para apartados o rentas tomadas por WhatsApp o en persona.</p>

      {cargandoDatos && <p>Cargando clientes y productos...</p>}
      {error && <p>{error}</p>}
      {mensaje && <p>{mensaje}</p>}

      {!cargandoDatos && (
        <form onSubmit={manejarSubmit}>
          <div>
            <label htmlFor="cliente-manual">Cliente: </label>
            <select
              id="cliente-manual"
              value={clienteId}
              onChange={(e) => manejarCambioCliente(e.target.value)}
            >
              {clientes.map((c) => (
                <option key={c.ID} value={c.ID}>
                  {c.Nombre} {c.Num_cel ? `(${c.Num_cel})` : ""}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fecha-manual">Fecha del evento: </label>
            <input
              id="fecha-manual"
              type="date"
              value={fecha}
              onChange={(e) => setFecha(e.target.value)}
              required
            />

            <label htmlFor="hora-manual">Hora: </label>
            <input
              id="hora-manual"
              type="time"
              value={hora}
              onChange={(e) => setHora(e.target.value)}
              required
            />
          </div>

          <div>
            <label htmlFor="direccion-manual">Dirección de envío: </label>
            <input
              id="direccion-manual"
              type="text"
              value={direccionEnvio}
              onChange={(e) => setDireccionEnvio(e.target.value)}
              placeholder="Calle, número, colonia..."
              required
            />
          </div>

          <h3>Productos / inflables / mobiliario</h3>
          {lineas.map((linea, idx) => (
            <div key={idx}>
              <select
                value={linea.ID_Producto}
                onChange={(e) =>
                  actualizarLinea(idx, "ID_Producto", Number(e.target.value))
                }
              >
                {productos.map((p) => (
                  <option key={p.ID} value={p.ID}>
                    {p.Nombre} (${Number(p.Precio).toFixed(2)})
                  </option>
                ))}
              </select>

              <input
                type="number"
                min={1}
                value={linea.Cantidad}
                onChange={(e) =>
                  actualizarLinea(idx, "Cantidad", Number(e.target.value))
                }
                style={{ width: "70px", marginLeft: "8px" }}
              />

              {lineas.length > 1 && (
                <button
                  type="button"
                  onClick={() => quitarLinea(idx)}
                  style={{ marginLeft: "8px" }}
                >
                  Quitar
                </button>
              )}
            </div>
          ))}

          <button type="button" onClick={agregarLinea} style={{ marginTop: "8px" }}>
            + Agregar producto
          </button>

          <div style={{ marginTop: "12px" }}>
            <label htmlFor="envio-manual">Costo de envío ($): </label>
            <input
              id="envio-manual"
              type="number"
              min={0}
              step="0.01"
              value={envio}
              onChange={(e) => setEnvio(e.target.value)}
            />
          </div>

          <div style={{ marginTop: "8px" }}>
            <label>
              <input
                type="checkbox"
                checked={usarTotalManual}
                onChange={(e) => setUsarTotalManual(e.target.checked)}
              />{" "}
              Ajustar total manualmente
            </label>
            {usarTotalManual && (
              <input
                type="number"
                min={0}
                step="0.01"
                value={totalManual}
                onChange={(e) => setTotalManual(e.target.value)}
                placeholder={totalCalculado.toFixed(2)}
                style={{ marginLeft: "8px" }}
              />
            )}
            <p>
              <strong>Total a registrar: ${Number(totalFinal).toFixed(2)}</strong>
            </p>
          </div>

          <div>
            <label htmlFor="estado-pago-manual">Estado de pago inicial: </label>
            <select
              id="estado-pago-manual"
              value={estadoPago}
              onChange={(e) => setEstadoPago(e.target.value)}
            >
              <option value="pagado">pagado</option>
              <option value="pendiente">pendiente</option>
              <option value="en_revision">en_revision</option>
              <option value="rechazado">rechazado</option>
            </select>

            <label htmlFor="metodo-pago-manual" style={{ marginLeft: "12px" }}>
              Método / canal:
            </label>
            <input
              id="metodo-pago-manual"
              type="text"
              value={metodoPago}
              onChange={(e) => setMetodoPago(e.target.value)}
            />
          </div>

          <div style={{ marginTop: "16px" }}>
            <button type="submit" disabled={enviando}>
              {enviando ? "Guardando orden..." : "Registrar orden manual"}
            </button>
          </div>
        </form>
      )}
    </main>
  );
}

export default RegistrarOrdenManual;