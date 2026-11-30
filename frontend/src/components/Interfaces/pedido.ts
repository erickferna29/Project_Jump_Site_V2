export interface Pedido {
  Num_Pedido: number;
  Fecha: string;
  hora: string;
  Direccion_Envio: string;
  Envio: string | number;
  Total: string | number;
  estado_pago?: string | null;
  metodo_pago?: string | null;
  comprobante_url?: string | null;
}