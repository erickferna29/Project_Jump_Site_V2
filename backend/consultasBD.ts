import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./conexionBD";

const app = express();
app.use(cors());
app.use(express.json());

//funcion que obtiene todos datos de productos
app.get("/api/datos", async (req, res) => {
  try {
    const ordenes: Record<string, string> = {
      nombre_asc: '"Nombre" ASC',
      nombre_desc: '"Nombre" DESC',
      precio_asc: 'CAST("Precio" AS NUMERIC) ASC',
      precio_desc: 'CAST("Precio" AS NUMERIC) DESC',
    };

    const ordenParam = String(req.query.orden ?? "nombre_asc");
    const orderByClause = ordenes[ordenParam] ?? '"Nombre" ASC';

    const query = `SELECT * FROM "Productos" ORDER BY ${orderByClause}`;
    const result = await pool.query(query);

    res.json(result.rows);
  } catch (error) {
    console.error("Error en consulta:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// funcion para registrar clientes
app.post("/api/auth/register", async (req, res) => {
  const { nombre, num_cel, correo, direccion, password } = req.body;
  
  if (!nombre || !correo || !password) {
    return res
    .status(400)
    .json({ error: "Nombre, correo y contraseña son obligatorios" });
  }

  try {
 const existe = await pool.query(
  'SELECT "ID" FROM "Clientes" WHERE "Correo" = $1',
  [correo]
);

    if (existe.rows.length > 0) {
      return res.status(400).json({ error: "El correo ya esta registrado" });
    }
    const result = await pool.query(
      `INSERT INTO "Clientes" ("Nombre", "Num_cel", "Correo", "Direccion", "Password")
      VALUES ($1, $2, $3, $4, $5) 
      RETURNING "ID", "Nombre", "Num_cel", "Correo", "Direccion"`,
     [nombre, num_cel || null, correo, direccion || null, password]
     );

     return res.status(201).json({
      message: "Cuenta creada con exito:",
      rol: "cliente:",
      usuario: result.rows[0],
     });
} catch (error) {
  console.error("Error al registrar cliente:", error);
  return res.status(500).json({ message: "Error al crear la cuenta" });
}
});

//apuntar a un puerto 
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});