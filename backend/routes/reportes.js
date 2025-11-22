const express = require("express")
const pool = require("../config/database")
const { auth, checkRole } = require("../middleware/auth")

const router = express.Router()

// Reporte general (solo supervisores y coordinadores)
router.get("/general", auth, checkRole(["supervisor", "coordinador"]), async (req, res) => {
  try {
    // Total de incidencias
    const [total] = await pool.query("SELECT COUNT(*) as total FROM incidencias")

    // Incidencias por estado
    const [porEstado] = await pool.query("SELECT estado, COUNT(*) as cantidad FROM incidencias GROUP BY estado")

    // Incidencias por área
    const [porArea] = await pool.query(
      `SELECT a.nombre, COUNT(i.id) as cantidad 
       FROM incidencias i 
       LEFT JOIN areas a ON i.area_id = a.id 
       GROUP BY a.nombre`,
    )

    // Incidencias por tipo
    const [porTipo] = await pool.query(
      `SELECT t.nombre, COUNT(i.id) as cantidad 
       FROM incidencias i 
       LEFT JOIN tipos_incidencia t ON i.tipo_id = t.id 
       GROUP BY t.nombre`,
    )

    // Tiempo promedio de resolución
    const [tiempoPromedio] = await pool.query(
      `SELECT AVG(TIMESTAMPDIFF(HOUR, fecha_creacion, fecha_resolucion)) as promedio_horas 
       FROM incidencias 
       WHERE fecha_resolucion IS NOT NULL`,
    )

    res.json({
      total: total[0].total,
      porEstado,
      porArea,
      porTipo,
      tiempoPromedioResolucion: tiempoPromedio[0].promedio_horas,
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al generar reporte" })
  }
})

// Top técnicos con más incidencias
router.get("/top-tecnicos", auth, checkRole(["coordinador"]), async (req, res) => {
  try {
    const [tecnicos] = await pool.query(
      `SELECT u.nombre, COUNT(i.id) as total_incidencias
       FROM incidencias i
       LEFT JOIN usuarios u ON i.creador_id = u.id
       GROUP BY u.id, u.nombre
       ORDER BY total_incidencias DESC
       LIMIT 10`,
    )

    res.json(tecnicos)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener reporte" })
  }
})

// Tendencias mensuales
router.get("/tendencias", auth, checkRole(["supervisor", "coordinador"]), async (req, res) => {
  try {
    const [tendencias] = await pool.query(
      `SELECT 
        DATE_FORMAT(fecha_creacion, '%Y-%m') as mes,
        COUNT(*) as cantidad
       FROM incidencias
       GROUP BY mes
       ORDER BY mes DESC
       LIMIT 12`,
    )

    res.json(tendencias)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error al obtener tendencias" })
  }
})

module.exports = router
