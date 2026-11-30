import "dotenv/config";
import express from "express";
import cors from "cors";
import { pool } from "./conexionBD";
import crypto from "crypto";
import { enviarCorreoRecuperacion } from "./enviarCorreo";

const app = express();
app.use(cors());
app.use(express.json({ limit: "10mb" }));

// Obtener todos los productos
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

    const incluirInactivos = req.query.todos === "1";
    const where = incluirInactivos ? "" : 'WHERE "Activo" = true';
    const query = `SELECT * FROM "Productos" ${where} ORDER BY ${orderByClause}`;
    const result = await pool.query(query);

    res.json(result.rows);
  } catch (error) {
    console.error("Error en consulta:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// Agregar dirección de cliente
app.post("/api/clientes/:id/direcciones", async (req, res) => {
  const { Alias, Calle_Numero, Colonia, Codigo_Postal, Tipo_Edificio, Detalles } = req.body;

  if (!Alias || !Calle_Numero || !Colonia || !Codigo_Postal) {
    return res
      .status(400)
      .json({ error: "Alias, calle, colonia y código postal son obligatorios" });
  }

  try {
    const result = await pool.query(
      `INSERT INTO "Direcciones_Cliente"
        ("ID_Cliente", "Alias", "Calle_Numero", "Colonia", "Codigo_Postal", "Tipo_Edificio", "Detalles")
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING "ID_Direccion"`,
      [
        Number(req.params.id),
        Alias,
        Calle_Numero,
        Colonia,
        Codigo_Postal,
        Tipo_Edificio || null,
        Detalles || null,
      ]
    );
    return res.status(201).json(result.rows[0]);
  } catch (error) {
    console.error("Error al agregar direccion:", error);
    return res.status(500).json({ error: "Error al guardar la dirección" });
  }
});

// Obtener direcciones de un cliente
app.get("/api/clientes/:id/direcciones", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT "ID_Direccion", "Alias", "Calle_Numero", "Colonia",
              "Codigo_Postal", "Tipo_Edificio", "Detalles"
       FROM "Direcciones_Cliente"
       WHERE "ID_Cliente" = $1
       ORDER BY "ID_Direccion" ASC`,
      [Number(req.params.id)]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al consultar direcciones:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// Editar dirección
app.put("/api/direcciones/:id", async (req, res) => {
  const { Alias, Calle_Numero, Colonia, Codigo_Postal, Tipo_Edificio, Detalles, clienteId } = req.body;

  if (!Alias || !Calle_Numero || !Colonia || !Codigo_Postal) {
    return res
      .status(400)
      .json({ error: "Alias, calle, colonia y código postal son obligatorios" });
  }

  try {
    const result = await pool.query(
      `UPDATE "Direcciones_Cliente"
       SET "Alias" = $1, "Calle_Numero" = $2, "Colonia" = $3,
           "Codigo_Postal" = $4, "Tipo_Edificio" = $5, "Detalles" = $6
       WHERE "ID_Direccion" = $7 AND "ID_Cliente" = $8`,
      [
        Alias,
        Calle_Numero,
        Colonia,
        Codigo_Postal,
        Tipo_Edificio || null,
        Detalles || null,
        Number(req.params.id),
        Number(clienteId),
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Dirección no encontrada" });
    }
    return res.json({ message: "Dirección actualizada" });
  } catch (error) {
    console.error("Error al editar direccion:", error);
    return res.status(500).json({ error: "Error al guardar la dirección" });
  }
});

// Eliminar dirección
app.delete("/api/direcciones/:id", async (req, res) => {
  try {
    const result = await pool.query(
      `DELETE FROM "Direcciones_Cliente"
       WHERE "ID_Direccion" = $1 AND "ID_Cliente" = $2`,
      [Number(req.params.id), Number(req.query.clienteId)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Dirección no encontrada" });
    }
    return res.json({ message: "Dirección eliminada" });
  } catch (error) {
    console.error("Error al eliminar direccion:", error);
    return res.status(500).json({ error: "Error al eliminar la dirección" });
  }
});

// Consultar pedidos de un cliente
app.get("/api/clientes/:id/pedidos", async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT "Num_Pedido", to_char("Fecha", 'YYYY-MM-DD') AS "Fecha",
              "hora", "Direccion_Envio", "Envio", "Total",
              estado_pago, comprobante_url, metodo_pago, fecha_pago
       FROM "Pedidos"
       WHERE "ID_Cliente" = $1
       ORDER BY "Fecha" DESC, "hora" DESC`,
      [Number(req.params.id)]
    );
    res.json(result.rows);
  } catch (error) {
    console.error("Error al consultar pedidos:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// Crear pedido (con Detalle_Pedido)
app.post("/api/pedidos", async (req, res) => {
  const { Fecha, hora, Direccion_Envio, Envio, Total, ID_Cliente, items } = req.body;

  if (!Fecha || !hora || !Direccion_Envio || !ID_Cliente) {
    return res
      .status(400)
      .json({ error: "Fecha, hora, dirección de envío y cliente son obligatorios" });
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const pedidoResult = await client.query(
      `INSERT INTO "Pedidos"
        ("Fecha", "hora", "Direccion_Envio", "Envio", "Total", "ID_Cliente", estado_pago)
       VALUES ($1, $2, $3, $4, $5, $6, 'pendiente')
       RETURNING "Num_Pedido", to_char("Fecha", 'YYYY-MM-DD') AS "Fecha",
                 "hora", "Direccion_Envio", "Envio", "Total", "ID_Cliente", estado_pago`,
      [
        Fecha,
        hora,
        Direccion_Envio,
        Number(Envio) || 0,
        Number(Total) || 0,
        Number(ID_Cliente),
      ]
    );

    const pedidoCreado = pedidoResult.rows[0];

    if (Array.isArray(items) && items.length > 0) {
      for (const item of items) {
        await client.query(
          `INSERT INTO "Detalle_Pedido" ("Num_Pedido", "ID_Producto", "Cantidad")
           VALUES ($1, $2, $3)`,
          [
            pedidoCreado.Num_Pedido,
            Number(item.ID_Producto),
            Math.max(1, Number(item.Cantidad) || 1),
          ]
        );
      }
    }

    await client.query("COMMIT");
    return res.status(201).json(pedidoCreado);
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error al crear pedido:", error);
    return res.status(500).json({ error: "Error al registrar el pedido en la base de datos" });
  } finally {
    client.release();
  }
});

// Registrar método de pago y comprobante ('en_revision')
app.post("/api/pedidos/:numPedido/comprobante", async (req, res) => {
  const numPedido = Number(req.params.numPedido);
  const { metodo_pago, comprobante_url } = req.body;

  if (!metodo_pago || !comprobante_url) {
    return res.status(400).json({
      error: "El método de pago y el comprobante son obligatorios",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE "Pedidos"
       SET metodo_pago = $1,
           comprobante_url = $2,
           estado_pago = 'en_revision'
       WHERE "Num_Pedido" = $3
       RETURNING "Num_Pedido", estado_pago, metodo_pago, comprobante_url`,
      [String(metodo_pago).trim(), String(comprobante_url).trim(), numPedido]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    return res.status(200).json({
      message: "Comprobante enviado, tu pago está en revisión",
      pedido: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar comprobante:", error);
    return res.status(500).json({ error: "Error al actualizar el comprobante" });
  }
});

// Aprobar o rechazar pago desde el panel admin
app.patch("/api/pedidos/:numPedido/estado-pago", async (req, res) => {
  const numPedido = Number(req.params.numPedido);
  const { estado_pago, id_admin } = req.body;

  const permitidos = ["pendiente", "en_revision", "pagado", "rechazado"];
  if (!permitidos.includes(String(estado_pago))) {
    return res.status(400).json({ error: "Estado de pago no válido" });
  }

  try {
    const esPagado = estado_pago === "pagado";

    const result = await pool.query(
      `UPDATE "Pedidos"
       SET estado_pago = $1,
           id_admin = $2,
           fecha_pago = CASE WHEN $3 THEN NOW() ELSE NULL END
       WHERE "Num_Pedido" = $4
       RETURNING "Num_Pedido", estado_pago, id_admin, fecha_pago`,
      [estado_pago, id_admin ? Number(id_admin) : null, esPagado, numPedido]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: "Pedido no encontrado" });
    }

    return res.status(200).json({
      message: "Estado de pago actualizado",
      pedido: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar estado de pago:", error);
    return res.status(500).json({ error: "Error al actualizar estado de pago" });
  }
});

// Órdenes de pedidos para el panel de admin
app.get("/api/pedidos", async (req, res) => {
  try {
    const filtros: Record<string, string> = {
      pendientes: "WHERE p.estado_pago = 'pendiente'",
      en_revision: "WHERE p.estado_pago = 'en_revision'",
      pagados: "WHERE p.estado_pago = 'pagado'",
      rechazados: "WHERE p.estado_pago = 'rechazado'",
      todas: "",
    };

    const estado = String(req.query.estado ?? "todas");
    const where = filtros[estado] ?? "";

    const result = await pool.query(
      `SELECT p."Num_Pedido", to_char(p."Fecha", 'YYYY-MM-DD') AS "Fecha",
              p."hora", p."Direccion_Envio", p."Envio", p."Total",
              p."ID_Cliente", p.id_admin, p.estado_pago,
              p.comprobante_url, p.metodo_pago, p.fecha_pago,
              c."Nombre" AS "Cliente", c."Num_cel"
       FROM "Pedidos" p
       LEFT JOIN "Clientes" c ON c."ID" = p."ID_Cliente"
       ${where}
       ORDER BY p."Fecha" DESC, p."hora" DESC`
    );

    res.json(result.rows);
  } catch (error) {
    console.error("Error al consultar pedidos:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// Consultar disponibilidad por fecha (solo pedidos 'pagado')
app.get("/api/productos/:id/disponibilidad", async (req, res) => {
  const idProducto = Number(req.params.id);
  const fecha = String(req.query.fecha ?? "");

  if (!fecha) {
    return res.status(400).json({ error: "La fecha es obligatoria" });
  }

  try {
    const prodRes = await pool.query(
      `SELECT "Stock" FROM "Productos" WHERE "ID" = $1`,
      [idProducto]
    );

    if (prodRes.rows.length === 0) {
      return res.status(404).json({ error: "Producto no encontrado" });
    }

    const stockTotal = Math.max(1, Number(prodRes.rows[0].Stock) || 1);

    const ocupadosRes = await pool.query(
      `SELECT COALESCE(SUM(dp."Cantidad"), 0) AS reservado
       FROM "Detalle_Pedido" dp
       INNER JOIN "Pedidos" p ON p."Num_Pedido" = dp."Num_Pedido"
       WHERE dp."ID_Producto" = $1
         AND p."Fecha" = $2
         AND p.estado_pago = 'pagado'`,
      [idProducto, fecha]
    );

    const reservado = Number(ocupadosRes.rows[0].reservado) || 0;
    const disponible = Math.max(0, stockTotal - reservado);

    return res.json({
      stockTotal,
      reservado,
      disponible,
      bloqueado: disponible <= 0,
    });
  } catch (error) {
    console.error("Error al consultar disponibilidad:", error);
    return res.status(500).json({ error: "Error al consultar disponibilidad" });
  }
});

// Obtener categorías
app.get("/api/categorias", async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT DISTINCT "categorias" FROM "Productos" ORDER BY "categorias" ASC'
    );

    res.json(result.rows.map((fila) => fila.categorias));
  } catch (error) {
    console.error("Error al consultar categorias:", error);
    res.status(500).json({ error: "Error al consultar la base de datos" });
  }
});

// Registrar clientes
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
      message: "Cuenta creada con exito",
      rol: "cliente",
      usuario: result.rows[0],
    });
  } catch (error) {
    console.error("Error al registrar cliente:", error);
    return res.status(500).json({ message: "Error al crear la cuenta" });
  }
});

// Iniciar sesión (Clientes y Admins)
app.post("/api/auth/login", async (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res
      .status(400)
      .json({ message: "Correo y Contraseña son obligatorios" });
  }

  try {
    const ClienteResult = await pool.query(
      `SELECT "ID", "Nombre", "Num_cel", "Correo", "Direccion"
       FROM "Clientes"
       WHERE "Correo" = $1 AND "Password" = $2`,
      [correo, password]
    );

    if (ClienteResult.rows.length > 0) {
      return res.status(200).json({
        message: "Inicio de sesión exitoso",
        rol: "cliente",
        usuario: ClienteResult.rows[0],
      });
    }

    const AdminResult = await pool.query(
      `SELECT "id_admin", "usuario", "password", "nombre_completo"
       FROM "Administradores"
       WHERE "usuario" = $1 AND "password" = $2`,
      [correo, password]
    );

    if (AdminResult.rows.length > 0) {
      const admin = AdminResult.rows[0];
      return res.status(200).json({
        message: "Inicio de sesion de admin exitoso",
        rol: "admin",
        usuario: {
          ID: admin.id_admin,
          Nombre: admin.nombre_completo,
          Correo: admin.usuario,
        },
      });
    }

    return res.status(401).json({
      message: "Correo o contraseña incorrectos",
    });
  } catch (error) {
    console.error("Error al iniciar sesion:", error);
    return res.status(500).json({ message: "Error al iniciar sesion" });
  }
});

// Cambiar contraseña de cliente
app.put("/api/clientes/:id/password", async (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: "La contraseña es obligatoria" });
  }

  try {
    const result = await pool.query(
      `UPDATE "Clientes" SET "Password" = $1 WHERE "ID" = $2`,
      [password, Number(req.params.id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.status(200).json({ message: "Contraseña actualizada" });
  } catch (error) {
    console.error("Error al cambiar contraseña:", error);
    return res.status(500).json({ message: "Error al cambiar la contraseña" });
  }
});

// Actualizar perfil de cliente
app.put("/api/clientes/:id", async (req, res) => {
  const { id } = req.params;
  const { nombre, num_cel, correo, direccion } = req.body;

  if (!nombre || !correo) {
    return res
      .status(400)
      .json({ message: "El nombre y correo son obligatorios" });
  }

  try {
    const result = await pool.query(
      `UPDATE "Clientes"
       SET "Nombre" = $1, "Num_cel" = $2, "Correo" = $3, "Direccion" = $4
       WHERE "ID" = $5
       RETURNING "ID", "Nombre", "Num_cel", "Correo", "Direccion"`,
      [nombre, num_cel || null, correo, direccion || null, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Usuario no encontrado" });
    }

    return res.status(200).json({
      message: "Perfil actualizado con exito",
      usuario: result.rows[0],
    });
  } catch (error) {
    console.error("Error al actualizar perfil:", error);
    return res.status(500).json({ message: "Error al actualizar perfil" });
  }
});

// Obtener todos los administradores
app.get("/api/administradores", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT "id_admin", "usuario", "nombre_completo", "activo", "fecha_creacion"
       FROM "Administradores"
       ORDER BY "id_admin" ASC`
    );
    return res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al consultar administradores:", error);
    return res.status(500).json({ message: "Error al consultar administradores" });
  }
});

// Agregar administradores
app.post("/api/administradores", async (req, res) => {
  const { usuario, nombre_completo, password } = req.body;

  if (!usuario || !nombre_completo || !password) {
    return res.status(400).json({
      message: "Correo, nombre completo y contraseña son obligatorios",
    });
  }

  try {
    const existe = await pool.query(
      `SELECT "id_admin" FROM "Administradores" WHERE "usuario" = $1`,
      [usuario]
    );

    if (existe.rows.length > 0) {
      return res.status(400).json({
        message: "Ya existe un administrador con ese usuario/correo",
      });
    }

    const result = await pool.query(
      `INSERT INTO "Administradores" ("usuario", "password", "nombre_completo", "activo", "fecha_creacion")
       VALUES ($1, $2, $3, TRUE, NOW())
       RETURNING "id_admin", "usuario", "nombre_completo", "activo", "fecha_creacion"`,
      [usuario, password, nombre_completo]
    );

    return res.status(201).json({
      message: "Administrador agregado con exito",
      administrador: result.rows[0],
    });
  } catch (error) {
    console.error("Error al agregar administrador:", error);
    return res.status(500).json({ message: "Error al agregar administrador" });
  }
});

// Desactivar administrador
app.put("/api/administradores/:id/desactivar", async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE "Administradores" SET "activo" = false WHERE "id_admin" = $1`,
      [Number(req.params.id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Administrador no encontrado" });
    }

    return res.json({ message: "Administrador desactivado" });
  } catch (error) {
    console.error("Error al desactivar administrador:", error);
    return res.status(500).json({ message: "Error al desactivar administrador" });
  }
});

// Agregar productos (Admins)
app.post("/api/productos", async (req, res) => {
  const { Nombre, Precio, Medidas, Genero, categorias, Imagen1, Imagen2, Imagen3, Imagen4 } = req.body;

  if (!Nombre || !Precio || !Medidas || !Genero || !categorias || !Imagen1) {
    return res.status(400).json({
      message:
        "Nombre, precio, medidas, genero, categoria y imagen son obligatorios",
    });
  }

  try {
    const result = await pool.query(
      `INSERT INTO "Productos" ("Nombre", "Precio", "Medidas", "Genero", "categorias", "Imagen1", "Imagen2", "Imagen3", "Imagen4")
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [
        String(Nombre).trim(),
        Number(Precio),
        String(Medidas).trim(),
        String(Genero).trim(),
        String(categorias).trim(),
        String(Imagen1).trim(),
        Imagen2 ? String(Imagen2).trim() : "",
        Imagen3 ? String(Imagen3).trim() : "",
        Imagen4 ? String(Imagen4).trim() : "",
      ]
    );

    return res.status(201).json({
      message: "Producto agregado con exito",
      producto: result.rows[0],
    });
  } catch (error) {
    console.error("Error al agregar producto:", error);
    return res.status(500).json({ message: "Error al agregar producto" });
  }
})

// modificar producto (Admins)
app.put("/api/productos/:id", async (req, res) => {
  const { Nombre, Precio, Medidas, Genero, categorias, Stock, Imagen1, Imagen2, Imagen3, Imagen4 } =
    req.body;

  if (!Nombre || Precio === "" || Precio == null || !Medidas || !Genero || !categorias || !Imagen1) {
    return res.status(400).json({
      message: "Nombre, precio, medidas, género, categoría e imagen principal son obligatorios",
    });
  }

  try {
    const result = await pool.query(
      `UPDATE "Productos"
       SET "Nombre" = $1, "Precio" = $2, "Medidas" = $3, "Genero" = $4,
           "categorias" = $5, "Stock" = $6,
           "Imagen1" = $7, "Imagen2" = $8, "Imagen3" = $9, "Imagen4" = $10
       WHERE "ID" = $11`,
      [
        String(Nombre).trim(),
        Number(Precio),
        String(Medidas).trim(),
        String(Genero).trim(),
        String(categorias).trim(),
        Stock === "" || Stock == null ? null : Number(Stock),
        String(Imagen1).trim(),
        Imagen2 ? String(Imagen2).trim() : "",
        Imagen3 ? String(Imagen3).trim() : "",
        Imagen4 ? String(Imagen4).trim() : "",
        Number(req.params.id),
      ]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    return res.json({ message: "Producto actualizado" });
  } catch (error) {
    console.error("Error al modificar producto:", error);
    return res.status(500).json({ message: "Error al modificar el producto" });
  }
});

// activar o desactivar producto (Admins)
app.put("/api/productos/:id/estado", async (req, res) => {
  const { activo } = req.body;

  if (typeof activo !== "boolean") {
    return res.status(400).json({ message: "El estado es obligatorio" });
  }

  try {
    const result = await pool.query(
      `UPDATE "Productos" SET "Activo" = $1 WHERE "ID" = $2`,
      [activo, Number(req.params.id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Producto no encontrado" });
    }

    return res.json({ message: activo ? "Producto activado" : "Producto desactivado" });
  } catch (error) {
    console.error("Error al cambiar estado del producto:", error);
    return res.status(500).json({ message: "Error al cambiar el estado del producto" });
  }
});
//desactivar administrador
app.put("/api/administradores/:id/desactivar", async (req, res) => {
  try {
    const result = await pool.query(
      `UPDATE "Administradores" SET "activo" = false WHERE "id_admin" = $1`,
      [Number(req.params.id)]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ message: "Administrador no encontrado" });
    }

    return res.json({ message: "Administrador desactivado" });
  } catch (error) {
    console.error("Error al desactivar administrador:", error);
    return res.status(500).json({ message: "Error al desactivar administrador" });
  }
});

// Pedir recuperación de contraseña (manda el correo)
app.post("/api/auth/recuperar", async (req, res) => {
  const { correo } = req.body;

  if (!correo || !String(correo).trim()) {
    return res.status(400).json({ message: "El correo es obligatorio" });
  }

  const correoLimpio = String(correo).trim();

  try {
    const existe = await pool.query(
      `SELECT "ID" FROM "Clientes" WHERE "Correo" = $1`,
      [correoLimpio]
    );

    if (existe.rows.length > 0) {
      const token = crypto.randomBytes(32).toString("hex");
      const tokenHash = crypto.createHash("sha256").update(token).digest("hex");

      await pool.query(
        `DELETE FROM "Recuperacion_Tokens" WHERE "Correo" = $1`,
        [correoLimpio]
      );
      await pool.query(
        `INSERT INTO "Recuperacion_Tokens" ("Correo", "Token", "Expiracion")
         VALUES ($1, $2, NOW() + INTERVAL '1 hour')`,
        [correoLimpio, tokenHash]
      );

      const frontend = process.env.FRONTEND_URL ?? "http://localhost:5173";
      await enviarCorreoRecuperacion(correoLimpio, `${frontend}/?token=${token}`);
    }

    return res.status(200).json({
      message: "Si el correo está registrado, te enviamos un mensaje para cambiar tu contraseña",
    });
  } catch (error) {
    console.error("Error al enviar correo de recuperacion:", error);
    return res.status(500).json({ message: "No se pudo enviar el correo" });
  }
});

// Cambiar la contraseña con el token del correo
app.post("/api/auth/restablecer", async (req, res) => {
  const { token, password } = req.body;

  if (!token || !password) {
    return res.status(400).json({ message: "El enlace y la contraseña son obligatorios" });
  }

  try {
    const tokenHash = crypto.createHash("sha256").update(String(token)).digest("hex");

    const registro = await pool.query(
      `SELECT "Correo" FROM "Recuperacion_Tokens"
       WHERE "Token" = $1 AND "Expiracion" > NOW()`,
      [tokenHash]
    );

    if (registro.rows.length === 0) {
      return res.status(400).json({ message: "El enlace no es válido o ya venció" });
    }

    const correo = registro.rows[0].Correo;

    await pool.query(
      `UPDATE "Clientes" SET "Password" = $1 WHERE "Correo" = $2`,
      [password, correo]
    );
    await pool.query(
      `DELETE FROM "Recuperacion_Tokens" WHERE "Correo" = $1`,
      [correo]
    );

    return res.status(200).json({ message: "Contraseña actualizada" });
  } catch (error) {
    console.error("Error al restablecer contraseña:", error);
    return res.status(500).json({ message: "No se pudo cambiar la contraseña" });
  }
});

// Listar clientes para seleccionar en orden manual (Admin)
app.get("/api/clientes", async (_req, res) => {
  try {
    const result = await pool.query(
      `SELECT "ID", "Nombre", "Num_cel", "Correo", "Direccion"
       FROM "Clientes"
       ORDER BY "Nombre" ASC`
    );
    return res.json(result.rows);
  } catch (error) {
    console.error("Error al consultar clientes:", error);
    return res.status(500).json({ error: "Error al consultar clientes" });
  }
});

// Registrar orden manual desde el panel de admin (WhatsApp / en persona)
app.post("/api/admin/pedidos-manuales", async (req, res) => {
  const {
    Fecha,
    hora,
    Direccion_Envio,
    Envio,
    Total,
    ID_Cliente,
    id_admin,
    estado_pago,
    metodo_pago,
    comprobante_url,
    items,
  } = req.body;

  if (!Fecha || !hora || !Direccion_Envio || !ID_Cliente) {
    return res.status(400).json({
      error: "Fecha, hora, dirección de envío y cliente son obligatorios",
    });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      error: "Debes agregar al menos un producto a la orden",
    });
  }

  const estadosPermitidos = ["pendiente", "en_revision", "pagado", "rechazado"];
  const estadoFinal = estadosPermitidos.includes(String(estado_pago))
    ? String(estado_pago)
    : "pagado";

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Validar disponibilidad por fecha cuando la orden entra como 'pagado'
    if (estadoFinal === "pagado") {
      for (const item of items) {
        const idProd = Number(item.ID_Producto);
        const cantPedida = Math.max(1, Number(item.Cantidad) || 1);

        const prodRes = await client.query(
          `SELECT "Nombre", "Stock" FROM "Productos" WHERE "ID" = $1`,
          [idProd]
        );

        if (prodRes.rows.length === 0) {
          await client.query("ROLLBACK");
          return res.status(404).json({ error: `Producto #${idProd} no encontrado` });
        }

        const stockTotal = Math.max(1, Number(prodRes.rows[0].Stock) || 1);

        const ocupadosRes = await client.query(
          `SELECT COALESCE(SUM(dp."Cantidad"), 0) AS reservado
           FROM "Detalle_Pedido" dp
           INNER JOIN "Pedidos" p ON p."Num_Pedido" = dp."Num_Pedido"
           WHERE dp."ID_Producto" = $1
             AND p."Fecha" = $2
             AND p.estado_pago = 'pagado'`,
          [idProd, Fecha]
        );

        const reservado = Number(ocupadosRes.rows[0].reservado) || 0;
        const disponible = Math.max(0, stockTotal - reservado);

        if (cantPedida > disponible) {
          await client.query("ROLLBACK");
          return res.status(409).json({
            error: `Sin disponibilidad suficiente para "${prodRes.rows[0].Nombre}" el ${Fecha}. Disponibles: ${disponible}`,
          });
        }
      }
    }

    const esPagado = estadoFinal === "pagado";

    const pedidoResult = await client.query(
      `INSERT INTO "Pedidos"
        ("Fecha", "hora", "Direccion_Envio", "Envio", "Total", "ID_Cliente",
         id_admin, estado_pago, metodo_pago, comprobante_url, fecha_pago)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, CASE WHEN $11 THEN NOW() ELSE NULL END)
       RETURNING "Num_Pedido", to_char("Fecha", 'YYYY-MM-DD') AS "Fecha",
                 "hora", "Direccion_Envio", "Envio", "Total", "ID_Cliente",
                 id_admin, estado_pago, metodo_pago, fecha_pago`,
      [
        Fecha,
        hora,
        String(Direccion_Envio).trim(),
        Number(Envio) || 0,
        Number(Total) || 0,
        Number(ID_Cliente),
        id_admin ? Number(id_admin) : null,
        estadoFinal,
        metodo_pago ? String(metodo_pago).trim() : "Efectivo / WhatsApp",
        comprobante_url ? String(comprobante_url).trim() : null,
        esPagado,
      ]
    );

    const pedidoCreado = pedidoResult.rows[0];

    for (const item of items) {
      await client.query(
        `INSERT INTO "Detalle_Pedido" ("Num_Pedido", "ID_Producto", "Cantidad")
         VALUES ($1, $2, $3)`,
        [
          pedidoCreado.Num_Pedido,
          Number(item.ID_Producto),
          Math.max(1, Number(item.Cantidad) || 1),
        ]
      );
    }

    await client.query("COMMIT");
    return res.status(201).json({
      message: "Orden manual registrada con éxito",
      pedido: pedidoCreado,
    });
  } catch (error) {
    await client.query("ROLLBACK");
    console.error("Error al registrar orden manual:", error);
    return res.status(500).json({ error: "Error al registrar la orden manual" });
  } finally {
    client.release();
  }
});

// Apuntar a un puerto
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
  console.log(`Backend corriendo en http://localhost:${PORT}`);
});

