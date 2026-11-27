import type { Producto } from "./producto";

export interface ItemCarrito {
  producto: Producto;
  fechaRenta: Date;
  cantidad: number;
}