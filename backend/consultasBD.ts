import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./conexionBD";

const app = express();
app.use(cors());
app.use(express.json());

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

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});