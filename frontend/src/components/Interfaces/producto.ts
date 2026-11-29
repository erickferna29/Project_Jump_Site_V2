export interface Producto {
  ID: number;
  Nombre: string;
  Precio: string | number;
  Medidas: string;
  Genero: string;
  categorias: string;
  Imagen1: string;
  Imagen2: string;
  Imagen3: string;
  Imagen4: string;
  Stock: number;
  Activo?: boolean;
}
