import type { Producto } from "./Interfaces/producto";
import type { Direccion } from "./Interfaces/direccion";

const NUMERO_WHATSAPP = "+526688325731"; 

interface ItemCarrito {
  producto: Producto;
  fechaRenta: Date;
  cantidad: number;
}

interface VistaPedidoForaneoProps {
  direccion: Direccion | null;
  carrito: ItemCarrito[];
  fecha: string;
  hora: string;
  onVolverCheckout: () => void;
  onVolverCatalogo: () => void;
}

export default function VistaPedidoForaneo({
  direccion,
  carrito,
  fecha,
  hora,
  onVolverCheckout,
  onVolverCatalogo,
}: VistaPedidoForaneoProps) {
  const resumenProductos = carrito
    .map((item) => `- ${item.producto.Nombre} (x${item.cantidad})`)
    .join("\n");

  const direccionTexto = direccion
    ? `${direccion.Alias}:, Calle ${direccion.Calle_Numero},Colonia ${direccion.Colonia}, C.P. ${direccion.Codigo_Postal}`
    : "Sin dirección seleccionada";

  const mensajeWhatsApp = encodeURIComponent(
    `Hola, quiero cotizar un pedido foráneo:\n` +
      `Dirección: ${direccionTexto}\n` +
      `Fecha y hora: ${fecha} ${hora}\n` +
      `Productos:\n${resumenProductos}`
  );

  const urlWhatsApp = `https://wa.me/${NUMERO_WHATSAPP}?text=${mensajeWhatsApp}`;

  return (
    <section className="pedido_foraneo">
      <button type="button" onClick={onVolverCheckout}>
        ← Cambiar dirección
      </button>

      <h2>Pedido foráneo</h2>

      <p>
        Para pedidos foráneos contactar con el gestor de pedidos para ver si está
        dentro del rango.
      </p>

      <a href={urlWhatsApp} target="_blank" rel="noopener noreferrer">
        Contactar al gestor de pedidos por WhatsApp
      </a>

      <div>
        <button type="button" onClick={onVolverCatalogo}>
          Volver al catálogo
        </button>
      </div>
    </section>
  );
}