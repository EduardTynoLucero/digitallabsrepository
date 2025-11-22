"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import { useAuth } from "../context/AuthContext"
import axios from "../api/axios"
import { FiAlertCircle, FiClock, FiCheckCircle, FiPlusCircle, FiTrendingUp } from "react-icons/fi"
import "./Dashboard.css"

const Dashboard = () => {
  const { usuario } = useAuth()
  const [estadisticas, setEstadisticas] = useState(null)
  const [incidenciasRecientes, setIncidenciasRecientes] = useState([])
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarDatos()
  }, [])

  const cargarDatos = async () => {
    try {
      const [incidenciasRes, reportesRes] = await Promise.all([
        axios.get("/incidencias?limit=5"),
        usuario.rol !== "tecnico" ? axios.get("/reportes/general") : null,
      ])

      setIncidenciasRecientes(incidenciasRes.data)
      if (reportesRes) {
        setEstadisticas(reportesRes.data)
      }
    } catch (error) {
      console.error("Error al cargar datos:", error)
    } finally {
      setCargando(false)
    }
  }

  if (cargando) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    )
  }

  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1>Bienvenido, {usuario?.nombre}</h1>
          <p className="dashboard-subtitle">Aquí puedes ver un resumen de las incidencias</p>
        </div>
        <Link to="/incidencias/nueva" className="btn btn-primary">
          <FiPlusCircle />
          Nueva Incidencia
        </Link>
      </div>

      {estadisticas && (
        <div className="stats-grid">
          <div className="stat-card stat-total">
            <div className="stat-icon">
              <FiAlertCircle size={32} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Total Incidencias</p>
              <p className="stat-value">{estadisticas.total}</p>
            </div>
          </div>

          <div className="stat-card stat-pendiente">
            <div className="stat-icon">
              <FiClock size={32} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Pendientes</p>
              <p className="stat-value">
                {estadisticas.porEstado.find((e) => e.estado === "pendiente")?.cantidad || 0}
              </p>
            </div>
          </div>

          <div className="stat-card stat-proceso">
            <div className="stat-icon">
              <FiTrendingUp size={32} />
            </div>
            <div className="stat-content">
              <p className="stat-label">En Corrección</p>
              <p className="stat-value">
                {estadisticas.porEstado.find((e) => e.estado === "en_correccion")?.cantidad || 0}
              </p>
            </div>
          </div>

          <div className="stat-card stat-resuelta">
            <div className="stat-icon">
              <FiCheckCircle size={32} />
            </div>
            <div className="stat-content">
              <p className="stat-label">Resueltas</p>
              <p className="stat-value">{estadisticas.porEstado.find((e) => e.estado === "resuelta")?.cantidad || 0}</p>
            </div>
          </div>
        </div>
      )}

      <div className="dashboard-section">
        <div className="section-header">
          <h2>Incidencias Recientes</h2>
          <Link to="/incidencias" className="btn btn-outline">
            Ver todas
          </Link>
        </div>

        <div className="incidencias-list">
          {incidenciasRecientes.length === 0 ? (
            <div className="empty-state">
              <FiAlertCircle size={48} />
              <p>No hay incidencias registradas</p>
            </div>
          ) : (
            incidenciasRecientes.map((incidencia) => (
              <Link key={incidencia.id} to={`/incidencias/${incidencia.id}`} className="incidencia-card">
                <div className="incidencia-header">
                  <span className="incidencia-orden">#{incidencia.numero_orden}</span>
                  <span className={`badge badge-${incidencia.estado}`}>{incidencia.estado.replace("_", " ")}</span>
                </div>
                <h3 className="incidencia-tipo">{incidencia.tipo_nombre}</h3>
                <p className="incidencia-descripcion">{incidencia.descripcion}</p>
                <div className="incidencia-footer">
                  <span className="incidencia-area">{incidencia.area_nombre}</span>
                  <span className="incidencia-fecha">
                    {new Date(incidencia.fecha_creacion).toLocaleDateString("es-ES")}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default Dashboard
