"use client"

import { createContext, useState, useContext, useEffect } from "react"
import axios from "axios"

const AuthContext = createContext()

export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider")
  }
  return context
}

export const AuthProvider = ({ children }) => {
  const [usuario, setUsuario] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    const token = localStorage.getItem("token")
    const usuarioGuardado = localStorage.getItem("usuario")

    if (token && usuarioGuardado) {
      setUsuario(JSON.parse(usuarioGuardado))
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`
    }

    setCargando(false)
  }, [])

  const login = async (email, password) => {
    try {
      const response = await axios.post(`http://localhost:5000/api/auth/login`, {  email, password })

      const { token, usuario } = response.data

      localStorage.setItem("token", token)
      localStorage.setItem("usuario", JSON.stringify(usuario))
      axios.defaults.headers.common["Authorization"] = `Bearer ${token}`

      setUsuario(usuario)
      return { success: true }
    } catch (error) {
      return {
        success: false,
        error: error.response?.data?.error || "Error al iniciar sesión 2",
      }
    }
  }

  const logout = () => {
    localStorage.removeItem("token")
    localStorage.removeItem("usuario")
    delete axios.defaults.headers.common["Authorization"]
    setUsuario(null)
  }

  const value = {
    usuario,
    login,
    logout,
    cargando,
  }

  return <AuthContext.Provider value={value}>{!cargando && children}</AuthContext.Provider>
}
