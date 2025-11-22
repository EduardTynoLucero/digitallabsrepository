const express = require("express")
const pool = require("../config/database")
const { auth } = require("../middleware/auth")

const router = express.Router()

// Obtener áreas
router.get("/areas", auth, async (req, res) => {
  try {
    const [areas] = await pool.query("SELECT * FROM areas ORDER BY nombre")
    res.json(areas)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener áreas" })
  }
})

// Obtener tipos de incidencia
router.get("/tipos-incidencia", auth, async (req, res) => {
  try {
    const [tipos] = await pool.query("SELECT * FROM tipos_incidencia ORDER BY nombre")
    res.json(tipos)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener tipos de incidencia" })
  }
})

// Obtener usuarios
router.get("/usuarios", auth, async (req, res) => {
  try {
    const { rol } = req.query
    let query = "SELECT id, nombre, email, rol, area FROM usuarios WHERE activo = TRUE"
    const params = []

    if (rol) {
      query += " AND rol = ?"
      params.push(rol)
    }

    query += " ORDER BY nombre"

    const [usuarios] = await pool.query(query, params)
    res.json(usuarios)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener usuarios" })
  }
})

module.exports = router
