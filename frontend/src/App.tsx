import { useEffect, useRef, useState } from "react";
import Anuncio from "./components/Anuncio";
import "./styles/Style1.css";
import "./styles/BarraSup.css";
import "./styles/Footer.css";
import { TarjetaProducto } from "./components/TarjetaProducto";
import { DetalleProducto } from "./components/DetalleProducto";
import type { Producto } from "./components/Interfaces/producto";
import type { Direccion } from "./components/Interfaces/direccion";
import VistaPerfil from "./components/VistaPerfil";
import VistaDirecciones from "./components/VistaDirecciones";
import VistaPedidos from "./components/VistaPedidos";
import VistaPagoPedido from "./components/VistaPagoPedido";
import IconoUsuario from "./components/IconoUsuario";
import CrearCuenta from "./components/CrearCuenta";
import IniciarSesion from "./components/IniciarSesion";
import MenuLateral from "./components/MenuLateral";
import VistaCategoria from "./components/VistaCategoria";
import VistaOfertas from "./components/VistaOfertas";
import BarraBusqueda from "./components/BarraBusqueda";
import BarraSuperior from "./components/BarraSuperior";
import Checkout from "./components/Checkout";
import Slider from "./components/Slider";
import GestionAdministradores from "./components/GestionAdministradores";
import PanelAdmin from "./components/PanelAdmin";
import VistaOrdenesAdmin from "./components/VistaOrdenesAdmin";
import VistaProductosAdmin from "./components/VistaProductosAdmin";
import VistaPedidoForaneo from "./components/VistaPedidoForaneo";
import RecuperarPassword from "./components/RecuperarPassword";
import RestablecerPassword from "./components/RestablecerPassword";
import { AiOutlineShoppingCart } from "react-icons/ai";
import { FaInstagram, FaFacebook } from "react-icons/fa";

export default function App() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [irARenta, setIrARenta] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [carrito, setCarrito] = useState<
    { producto: Producto; fechaRenta: Date; cantidad: number }[]
  >([]);
  const [mostrarCarrito, setMostrarCarrito] = useState(false);
  const [tokenRecuperacion] = useState(
    () => new URLSearchParams(window.location.search).get("token") ?? ""
  );
  const [vista, setVista] = useState<
    | "catalogo"
    | "crearCuenta"
    | "iniciarSesion"
    | "perfil"
    | "direcciones"
    | "pedidos"
    | "pagoPedido"
    | "categoria"
    | "ofertas"
    | "checkout"
    | "pedidoForaneo"
    | "panelAdmin"
    | "Administradores"
    | "adminOrdenes"
    | "adminProductos"
    | "recuperar"
    | "restablecer"
  >(tokenRecuperacion ? "restablecer" : "catalogo");
  const [sesionIniciada, setSesionIniciada] = useState(
    Boolean(localStorage.getItem("usuario"))
  );
  const [irACheckout, setIrACheckout] = useState(false);
  const [rol, setRol] = useState<string | null>(localStorage.getItem("rol"));
  const [orden, setOrden] = useState("nombre_asc");
  const [anuncio, setAnuncio] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [recargaProductos, setRecargaProductos] = useState(0);
  const [pedidoCreado, setPedidoCreado] = useState<{
    Num_Pedido: number;
    Total: number;
  } | null>(null);
  const [datosForaneo, setDatosForaneo] = useState<{
    direccion: Direccion;
    fecha: string;
    hora: string;
  } | null>(null);

  const temporizador = useRef<number | undefined>(undefined);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarProductos() {
      try {
        setCargando(true);
        setError("");

        const params = new URLSearchParams({ orden });
        const respuesta = await fetch(
          `http://localhost:4000/api/datos?${params.toString()}`,
          { signal: controlador.signal }
        );

        if (!respuesta.ok) {
          throw new Error(`La API respondió con estado ${respuesta.status}`);
        }

        const datos: Producto[] = await respuesta.json();
        setProductos(datos);
      } catch (err) {
        if (err instanceof Error && err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controlador.signal.aborted) setCargando(false);
      }
    }

    cargarProductos();
    return () => controlador.abort();
  }, [orden, recargaProductos]);

  function abrirProducto(producto: Producto, renta = false) {
    setProductoSeleccionado(producto);
    setIrARenta(renta);
  }

  function cerrarProducto() {
    setProductoSeleccionado(null);
    setIrARenta(false);
  }

  function agregarAlCarrito(producto: Producto, fechaRenta: Date) {
    clearTimeout(temporizador.current);
    setAnuncio("Se agrego al carrito");
    temporizador.current = window.setTimeout(() => setAnuncio(""), 2000);

    setCarrito((prev) => {
      const idx = prev.findIndex(
        (item) =>
          item.producto.ID === producto.ID &&
          item.fechaRenta.getTime() === fechaRenta.getTime()
      );
      if (idx > -1) {
        const copia = [...prev];
        copia[idx] = { ...copia[idx], cantidad: copia[idx].cantidad + 1 };
        return copia;
      }
      return [...prev, { producto, fechaRenta, cantidad: 1 }];
    });
  }

  function quitarDelCarrito(productoId: Producto["ID"], timestamp: number) {
    setCarrito((prev) =>
      prev.filter(
        (item) =>
          !(item.producto.ID === productoId && item.fechaRenta.getTime() === timestamp)
      )
    );
  }

  function cerrarSesion() {
    localStorage.removeItem("usuario");
    localStorage.removeItem("rol");
    setSesionIniciada(false);
    setRol(null);
    setVista("catalogo");
  }

  function limpiarUrl() {
    window.history.replaceState({}, "", window.location.pathname);
  }

  function cambiarCantidad(
    productoId: Producto["ID"],
    timestamp: number,
    delta: number
  ) {
    setCarrito((prev) =>
      prev.map((item) => {
        if (
          item.producto.ID === productoId &&
          item.fechaRenta.getTime() === timestamp
        ) {
          const stockMaximo = Math.max(1, Number(item.producto.Stock) || 1);
          const nuevaCantidad = Math.min(
            stockMaximo,
            Math.max(1, item.cantidad + delta)
          );
          return { ...item, cantidad: nuevaCantidad };
        }
        return item;
      })
    );
  }

  const usuarioGuardado = localStorage.getItem("usuario");
  const usuario = usuarioGuardado ? JSON.parse(usuarioGuardado) : null;
  const terminoBusqueda = busqueda.trim().toLowerCase();
  const cantidadCarrito = carrito.reduce((acc, item) => acc + item.cantidad, 0);
  const productosFiltrados = productos.filter((producto) => {
    if (!terminoBusqueda) return true;
    return (
      producto.Nombre.toLowerCase().includes(terminoBusqueda) ||
      producto.categorias?.toLowerCase().includes(terminoBusqueda)
    );
  });

  return (
    <>
      <div className="barra_sup">
        <BarraSuperior>
          <div className="menu_lateral">
            <MenuLateral
              onInicio={() => setVista("catalogo")}
              onCategorias={() => setVista("categoria")}
              onOfertas={() => setVista("ofertas")}
              onPanelAdmin={() => setVista("panelAdmin")}
              rol={rol}
            />
          </div>

          <button
            type="button"
            className="logo_titulo"
            onClick={() => {
              setProductoSeleccionado(null);
              setIrARenta(false);
              setMostrarCarrito(false);
              setBusqueda("");
              setVista("catalogo");
            }}
          >
            <h2>Diversiones CASE</h2>
          </button>

          <div className="busqueda">
            <BarraBusqueda texto={busqueda} onCambiarTexto={setBusqueda} />
          </div>

          <div className="usuario">
            <IconoUsuario
              sesionIniciada={sesionIniciada}
              rol={rol}
              onCrearCuenta={() => setVista("crearCuenta")}
              onIniciarSesion={() => setVista("iniciarSesion")}
              onVerPerfil={() => setVista("perfil")}
              onVerDirecciones={() => setVista("direcciones")}
              onVerPedidos={() => setVista("pedidos")}
              onCerrarSesion={cerrarSesion}
            />
          </div>

          <div className="carrito">
            <button
              type="button"
              className="btn_icono"
              aria-label={`Carrito, ${cantidadCarrito} productos`}
              onClick={() => setMostrarCarrito((prev) => !prev)}
            >
              <AiOutlineShoppingCart size={26} />
              {cantidadCarrito > 0 && (
                <span className="carrito_contador">{cantidadCarrito}</span>
              )}
            </button>
            {mostrarCarrito && (
              <div className="carrito_panel">
                {carrito.length === 0 ? (
                  <p>Carrito vacío</p>
                ) : (
                  <>
                    <ul>
                      {carrito.map((item) => (
                        <li key={`${item.producto.ID}-${item.fechaRenta.getTime()}`}>
                          {item.producto.Nombre} - {item.fechaRenta.toLocaleString("es-MX")} - $
                          {Number(item.producto.Precio) * item.cantidad}{" "}
                          {item.producto.categorias?.trim().toLowerCase() === "mobiliario" && (
                            <>
                              <button
                                type="button"
                                disabled={item.cantidad <= 1}
                                onClick={() =>
                                  cambiarCantidad(item.producto.ID, item.fechaRenta.getTime(), -1)
                                }
                              >
                                -
                              </button>
                              <span> {item.cantidad} </span>
                              <button
                                type="button"
                                disabled={item.cantidad >= Number(item.producto.Stock)}
                                onClick={() =>
                                  cambiarCantidad(item.producto.ID, item.fechaRenta.getTime(), 1)
                                }
                              >
                                +
                              </button>
                            </>
                          )}{" "}
                          <button
                            type="button"
                            onClick={() =>
                              quitarDelCarrito(item.producto.ID, item.fechaRenta.getTime())
                            }
                          >
                            X
                          </button>
                        </li>
                      ))}
                    </ul>
                    <p>
                      Total: $
                      {carrito.reduce(
                        (acc, item) => acc + Number(item.producto.Precio) * item.cantidad,
                        0
                      )}
                    </p>

                    <button
                      type="button"
                      onClick={() => {
                        setMostrarCarrito(false);
                        if (!sesionIniciada || !usuario) {
                          setIrACheckout(true);
                          setVista("iniciarSesion");
                        } else {
                          setVista("checkout");
                        }
                      }}
                    >
                      Confirmar renta
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        </BarraSuperior>
      </div>

      <main className="catalogo">
        {vista === "crearCuenta" && (
          <CrearCuenta onVolver={() => setVista("catalogo")} />
        )}

        {vista === "perfil" && usuario && (
          <VistaPerfil usuario={usuario} onVolver={() => setVista("catalogo")} />
        )}

        {vista === "direcciones" && usuario && (
          <VistaDirecciones
            clienteId={Number(usuario.ID)}
            onVolver={() => setVista("catalogo")}
          />
        )}

        {vista === "pedidos" && usuario && (
          <VistaPedidos
            clienteId={Number(usuario.ID)}
            onVolver={() => setVista("catalogo")}
            onCerrarSesion={cerrarSesion}
            onIrAPagarPedido={(pedido) => {
              setPedidoCreado(pedido);
              setVista("pagoPedido");
            }}
          />
        )}

        {vista === "pagoPedido" && pedidoCreado && (
          <VistaPagoPedido
            numPedido={pedidoCreado.Num_Pedido}
            total={pedidoCreado.Total}
            onVolverPedidos={() => setVista("pedidos")}
            onPagoEnviado={() => setVista("pedidos")}
          />
        )}

        {vista === "iniciarSesion" && (
          <IniciarSesion
            onVolver={() => {
              setIrACheckout(false);
              setVista("catalogo");
            }}
            onOlvide={() => setVista("recuperar")}
            onExito={() => {
              setSesionIniciada(true);
              setRol(localStorage.getItem("rol"));
              if (irACheckout) {
                setIrACheckout(false);
                setVista("checkout");
              } else {
                setVista("catalogo");
              }
            }}
          />
        )}

        {vista === "recuperar" && (
          <RecuperarPassword onVolver={() => setVista("iniciarSesion")} />
        )}

        {vista === "restablecer" && tokenRecuperacion && (
          <RestablecerPassword
            token={tokenRecuperacion}
            onVolver={() => {
              limpiarUrl();
              setVista("catalogo");
            }}
            onIrAIniciarSesion={() => {
              limpiarUrl();
              setVista("iniciarSesion");
            }}
          />
        )}

        {vista === "categoria" && (
          <VistaCategoria
            productos={productosFiltrados}
            onOpen={abrirProducto}
            onVolver={() => setVista("catalogo")}
          />
        )}

        {vista === "ofertas" && (
          <VistaOfertas
            productos={productosFiltrados}
            onOpen={abrirProducto}
            onVolver={() => setVista("catalogo")}
          />
        )}

        {vista === "panelAdmin" && rol === "admin" && (
          <PanelAdmin
            onAdministradores={() => setVista("Administradores")}
            onOrdenes={() => setVista("adminOrdenes")}
            onProductos={() => setVista("adminProductos")}
            onVolver={() => setVista("catalogo")}
          />
        )}

        {vista === "Administradores" && rol === "admin" && (
          <GestionAdministradores onVolver={() => setVista("panelAdmin")} />
        )}

        {vista === "adminOrdenes" && rol === "admin" && (
          <VistaOrdenesAdmin onVolver={() => setVista("panelAdmin")} />
        )}

        {vista === "adminProductos" && rol === "admin" && (
          <VistaProductosAdmin
            onVolver={() => setVista("panelAdmin")}
            onCambio={() => setRecargaProductos((prev) => prev + 1)}
          />
        )}

        {vista === "checkout" && usuario && (
          <Checkout
            clienteId={Number(usuario.ID)}
            carrito={carrito}
            onIrADirecciones={() => setVista("direcciones")}
            onVolver={() => setVista("catalogo")}
            onPedidoCompletado={() => {
              setCarrito([]);
              setVista("pedidos");
            }}
            onPedidoForaneo={(datos) => {
              setDatosForaneo(datos);
              setVista("pedidoForaneo");
            }}
          />
        )}

        {vista === "pedidoForaneo" && (
          <VistaPedidoForaneo
            direccion={datosForaneo?.direccion ?? null}
            carrito={carrito}
            fecha={datosForaneo?.fecha ?? ""}
            hora={datosForaneo?.hora ?? ""}
            onVolverCheckout={() => setVista("checkout")}
            onVolverCatalogo={() => setVista("catalogo")}
          />
        )}

        {vista === "catalogo" && (
          <>
            <Slider />

            <h1>productos</h1>

            {cargando && <p>Cargando productos...</p>}
            {error && <p>{error}</p>}

            <div className="filtros_orden">
              <label htmlFor="ordenar-por">Ordenar por:</label>
              <select
                id="ordenar-por"
                value={orden}
                onChange={(e) => setOrden(e.target.value)}
              >
                <option value="nombre_asc">Nombre(A-z)</option>
                <option value="nombre_desc">Nombre(Z-a)</option>
                <option value="precio_asc">Precio(Menor a Mayor)</option>
                <option value="precio_desc">Precio(Mayor a menor)</option>
              </select>
            </div>

            {!cargando && productosFiltrados.length === 0 ? (
              <p>No hay productos disponibles.</p>
            ) : (
              <div className="contenedor_productos">
                {productosFiltrados.map((producto) => (
                  <TarjetaProducto
                    key={producto.ID}
                    producto={producto}
                    onOpen={abrirProducto}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {productoSeleccionado && (
          <DetalleProducto
            producto={productoSeleccionado}
            irARenta={irARenta}
            onClose={cerrarProducto}
            onAgregarAlCarrito={agregarAlCarrito}
          />
        )}

        <Anuncio mensaje={anuncio} />
      </main>

      <footer className="footer_redes">
        <div className="footer_iconos">
          <a
            className="btn_icono"
            href="https://www.instagram.com/diversiones_case?knvt=MWFtY29xcG8wOXBzdA=="
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <FaInstagram size={24} />
          </a>
          <a
            className="btn_icono"
            href="https://www.facebook.com/share/19rJY3epYu/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Facebook"
          >
            <FaFacebook size={24} />
          </a>
        </div>
        <p>®Todos los Derechos Reservados 2026</p>
      </footer>
    </>
  );
}