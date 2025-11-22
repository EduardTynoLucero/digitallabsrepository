const express = require("express")
const pool = require("../config/database")
const { auth } = require("../middleware/auth")
const multer = require("multer")
const path = require("path")

const router = express.Router()

// Configurar multer para subir imágenes
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/")
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname))
  },
})

const upload = multer({ storage })

// Crear incidencia
router.post("/", auth, upload.single("foto_evidencia"), async (req, res) => {
  try {
    const { numero_orden, fase, tipo_id, descripcion, area_id } = req.body
    const foto_evidencia = req.file ? req.file.filename : null
    const creador_id = req.usuario.id

    // Obtener supervisor del área
    const [area] = await pool.query("SELECT supervisor_id FROM areas WHERE id = ?", [area_id])

    const supervisor_id = area[0]?.supervisor_id || null

    const [result] = await pool.query(
      `INSERT INTO incidencias 
       (numero_orden, fase, tipo_id, descripcion, foto_evidencia, area_id, creador_id, supervisor_id) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [numero_orden, fase, tipo_id, descripcion, foto_evidencia, area_id, creador_id, supervisor_id],
    )

    // Registrar en historial
    await pool.query(
      "INSERT INTO historial_incidencias (incidencia_id, usuario_id, accion, descripcion) VALUES (?, ?, ?, ?)",
      [result.insertId, creador_id, "Creación", "Incidencia creada"],
    )

    res.status(201).json({
      mensaje: "Incidencia creada exitosamente",
      id: result.insertId,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al crear incidencia" })
  }
})

// Obtener incidencias (filtradas por rol)
router.get("/", auth, async (req, res) => {
  try {
    const { estado, area_id, tipo_id, fecha_desde, fecha_hasta } = req.query
    let query = `
      SELECT i.*, 
             t.nombre as tipo_nombre,
             a.nombre as area_nombre,
             u1.nombre as creador_nombre,
             u2.nombre as responsable_nombre,
             u3.nombre as supervisor_nombre
      FROM incidencias i
      LEFT JOIN tipos_incidencia t ON i.tipo_id = t.id
      LEFT JOIN areas a ON i.area_id = a.id
      LEFT JOIN usuarios u1 ON i.creador_id = u1.id
      LEFT JOIN usuarios u2 ON i.responsable_id = u2.id
      LEFT JOIN usuarios u3 ON i.supervisor_id = u3.id
      WHERE 1=1
    `

    const params = []

    // Filtrar según rol
    if (req.usuario.rol === "tecnico") {
      query += " AND i.creador_id = ?"
      params.push(req.usuario.id)
    } else if (req.usuario.rol === "supervisor") {
      query += " AND i.supervisor_id = ?"
      params.push(req.usuario.id)
    }

    // Filtros adicionales
    if (estado) {
      query += " AND i.estado = ?"
      params.push(estado)
    }
    if (area_id) {
      query += " AND i.area_id = ?"
      params.push(area_id)
    }
    if (tipo_id) {
      query += " AND i.tipo_id = ?"
      params.push(tipo_id)
    }
    if (fecha_desde) {
      query += " AND i.fecha_creacion >= ?"
      params.push(fecha_desde)
    }
    if (fecha_hasta) {
      query += " AND i.fecha_creacion <= ?"
      params.push(fecha_hasta)
    }

    query += " ORDER BY i.fecha_creacion DESC"

    const [incidencias] = await pool.query(query, params)
    res.json(incidencias)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener incidencias" })
  }
})

// Obtener incidencia por ID
router.get("/:id", auth, async (req, res) => {
  try {
    const [incidencias] = await pool.query(
      `SELECT i.*, 
              t.nombre as tipo_nombre,
              a.nombre as area_nombre,
              u1.nombre as creador_nombre,
              u2.nombre as responsable_nombre,
              u3.nombre as supervisor_nombre
       FROM incidencias i
       LEFT JOIN tipos_incidencia t ON i.tipo_id = t.id
       LEFT JOIN areas a ON i.area_id = a.id
       LEFT JOIN usuarios u1 ON i.creador_id = u1.id
       LEFT JOIN usuarios u2 ON i.responsable_id = u2.id
       LEFT JOIN usuarios u3 ON i.supervisor_id = u3.id
       WHERE i.id = ?`,
      [req.params.id],
    )

    if (incidencias.length === 0) {
      return res.status(404).json({ error: "Incidencia no encontrada" })
    }

    res.json(incidencias[0])
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener incidencia" })
  }
})

// Actualizar incidencia (supervisores y coordinadores)
router.put("/:id", auth, async (req, res) => {
  try {
    const { estado, responsable_id, causa_raiz, accion_correctiva } = req.body
    const updates = []
    const params = []

    if (estado) {
      updates.push("estado = ?")
      params.push(estado)
      if (estado === "resuelta" || estado === "cerrada") {
        updates.push("fecha_resolucion = NOW()")
      }
    }
    if (responsable_id) {
      updates.push("responsable_id = ?")
      params.push(responsable_id)
    }
    if (causa_raiz) {
      updates.push("causa_raiz = ?")
      params.push(causa_raiz)
    }
    if (accion_correctiva) {
      updates.push("accion_correctiva = ?")
      params.push(accion_correctiva)
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: "No hay campos para actualizar" })
    }

    params.push(req.params.id)

    await pool.query(`UPDATE incidencias SET ${updates.join(", ")} WHERE id = ?`, params)

    // Registrar en historial
    await pool.query(
      "INSERT INTO historial_incidencias (incidencia_id, usuario_id, accion, descripcion) VALUES (?, ?, ?, ?)",
      [req.params.id, req.usuario.id, "Actualización", JSON.stringify(req.body)],
    )

    res.json({ mensaje: "Incidencia actualizada exitosamente" })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al actualizar incidencia" })
  }
})

// Obtener historial de una incidencia
router.get("/:id/historial", auth, async (req, res) => {
  try {
    const [historial] = await pool.query(
      `SELECT h.*, u.nombre as usuario_nombre
       FROM historial_incidencias h
       LEFT JOIN usuarios u ON h.usuario_id = u.id
       WHERE h.incidencia_id = ?
       ORDER BY h.fecha DESC`,
      [req.params.id],
    )

    res.json(historial)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener historial" })
  }
})

module.exports = router
