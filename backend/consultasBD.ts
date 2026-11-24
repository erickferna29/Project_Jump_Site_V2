import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./conexionBD";

const app = express();
app.use(cors()); 
app.use(express.json());

//funcion que obtiene todos datos
app.get("/api/datos", async (_req, res) => {
  try {
    const result = await pool.query('Select * from "Productos"');
    res.json(result.rows);
  } catch (error) {
    console.error("Error en consulta:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

//apuntar a un puerto 
const PORT = process.env.PORT || 4000;


app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});