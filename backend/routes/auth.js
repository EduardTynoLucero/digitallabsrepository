const express = require("express")
const bcrypt = require("bcrypt")
const jwt = require("jsonwebtoken")
const pool = require("../config/database")

const router = express.Router()

// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body

    const [usuarios] = await pool.query("SELECT * FROM usuarios WHERE email = ? AND activo = TRUE", [email])

    if (usuarios.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" })
    }

    const usuario = usuarios[0]
    const passwordValido = await bcrypt.compare(password, usuario.password)

    if (passwordValido) {
      return res.status(401).json({ error: "Credenciales inválidas" })
    }

    const token = jwt.sign(
      {
        id: usuario.id,
        email: usuario.email,
        rol: usuario.rol,
        area: usuario.area,
      },
      process.env.JWT_SECRET,
      { expiresIn: "24h" },
    )

    res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        area: usuario.area,
      },
    })
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: "Error en el servidor API" })
  }
})


router.post("/login", async (req, res) => {
  try {
    console.log("BODY:", req.body);

    const { email, password } = req.body || {};
    if (!email || !password) {
      console.warn("Faltan credenciales");
      return res.status(400).json({ error: "Email y contraseña son requeridos" });
    }

    

    const [rows] = await pool.query("SELECT * FROM usuarios WHERE email = ? AND activo = TRUE", [email])
    console.log("ROWS LENGTH:", Array.isArray(rows) ? rows.length : "no-array");

    const usuarios = Array.isArray(rows) ? rows : [];
    if (usuarios.length === 0) {
      return res.status(401).json({ error: "Credenciales inválidas" });
    }

    const usuario = usuarios[0];
    if (!usuario.password) {
      console.error("Columna 'password' vacía o nombre incorrecto");
      return res.status(500).json({ error: "Configuración de credenciales inválida" });
    }

    const ok = await bcrypt.compare(password, usuario.password);
    console.log("PASSWORD OK:", ok);
    if (!ok) return res.status(401).json({ error: "Credenciales inválidas" });

    if (!process.env.JWT_SECRET) {
      console.error("JWT_SECRET no definido");
      return res.status(500).json({ error: "Config del servidor incompleta" });
    }

    const token = jwt.sign(
      { id: usuario.id, email: usuario.email, rol: usuario.rol, area: usuario.area },
      process.env.JWT_SECRET,
      { expiresIn: "24h" }
    );

    return res.json({
      token,
      usuario: {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email,
        rol: usuario.rol,
        area: usuario.area,
      },
    });
  } catch (error) {
    console.error("LOGIN ERROR:", error);
    return res.status(500).json({ error: "Error en el servidor API AUTENTICACION" });
  }
});

// Registro (solo para coordinadores)
router.post("/registro", async (req, res) => {
  try {
    const { nombre, email, password, rol, area } = req.body

    const hashedPassword = await bcrypt.hash(password, 10)

    const [result] = await pool.query(
      "INSERT INTO usuarios (nombre, email, password, rol, area) VALUES (?, ?, ?, ?, ?)",
      [nombre, email, hashedPassword, rol, area],
    )

    res.status(201).json({
      mensaje: "Usuario creado exitosamente",
      id: result.insertId,
    })
  } catch (error) {
    console.error(error)
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(400).json({ error: "El email ya está registrado" })
    }
    res.status(500).json({ error: "Error en el servidor" })
  }
})

module.exports = router
