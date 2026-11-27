import { useEffect, useState } from "react";
import "./styles/Style1.css";
import { TarjetaProducto } from "./components/TarjetaProducto";
import { DetalleProducto } from "./components/DetalleProducto";
import type { Producto } from "./components/Interfaces/producto";
import IconoUsuario from "./components/IconoUsuario";
import CrearCuenta from "./components/CrearCuenta";
import IniciarSesion from "./components/IniciarSesion";

export default function App() {
  const [productos, setProductos] = useState<Producto[]>([]);
  const [productoSeleccionado, setProductoSeleccionado] = useState<Producto | null>(null);
  const [irARenta, setIrARenta] = useState(false);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [vista, setVista] = useState<"catalogo" | "crearCuenta" | "iniciarSesion">("catalogo");
  const [sesionIniciada, setSesionIniciada] = useState(false);

  useEffect(() => {
    const controlador = new AbortController();

    async function cargarProductos() {
      try {
        const respuesta = await fetch("http://localhost:4000/api/datos", {
          signal: controlador.signal,
        });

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
  }, []);

  function abrirProducto(producto: Producto, renta = false) {
    setProductoSeleccionado(producto);
    setIrARenta(renta);
  }

  function cerrarProducto() {
    setProductoSeleccionado(null);
    setIrARenta(false);
  }

  if (cargando) return <main className="estado_pagina">Cargando productos...</main>;
  if (error) return <main className="estado_pagina">No se pudieron cargar los productos: {error}</main>;

  return (
    <main className="catalogo">
      <IconoUsuario
        sesionIniciada={sesionIniciada}
        onCrearCuenta={() => setVista("crearCuenta")}
        onIniciarSesion={() => setVista("iniciarSesion")}
        onCerrarSesion={() => setSesionIniciada(false)}
      />

      {vista === "crearCuenta" && (
        <CrearCuenta onVolver={() => setVista("catalogo")} />
      )}

      {vista === "iniciarSesion" && (
        <IniciarSesion
          onVolver={() => setVista("catalogo")}
          onExito={() => {
            setSesionIniciada(true);
            setVista("catalogo");
          }}
        />
      )}

      {vista === "catalogo" && (
        <>
          <h1>productos</h1>

          {productos.length === 0 ? (
            <p>No hay productos disponibles.</p>
          ) : (
            <div className="contenedor_productos">
              {productos.map((producto) => (
                <TarjetaProducto
                  key={producto.ID}
                  producto={producto}
                  onOpen={abrirProducto}
                />
              ))}
            </div>
          )}

          {productoSeleccionado && (
            <DetalleProducto
              producto={productoSeleccionado}
              irARenta={irARenta}
              onClose={cerrarProducto}
            />
          )}
        </>
      )}
    </main>
  );
}