const express = require("express")
const cors = require("cors")
const path = require("path")
require("dotenv").config()

const authRoutes = require("./routes/auth")
const incidenciasRoutes = require("./routes/incidencias")
const reportesRoutes = require("./routes/reportes")
const catalogosRoutes = require("./routes/catalogos")

const app = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.urlencoded({ extended: true }))
app.use("/uploads", express.static(path.join(__dirname, "uploads")))

// Rutas
app.use("/api/auth", authRoutes)
app.use("/api/incidencias", incidenciasRoutes)
app.use("/api/reportes", reportesRoutes)
app.use("/api/catalogos", catalogosRoutes)

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ mensaje: "API de Gestión de Incidencias funcionando correctamente" })
})

// Manejo de errores
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ error: "Algo salió mal!" })
})

app.listen(PORT, () => {
  console.log(`Servidor corriendo en puerto ${PORT}`)
})
