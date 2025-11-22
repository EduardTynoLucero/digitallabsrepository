"use client"

import { useState, useEffect } from "react"
import axios from "../api/axios"
import {
  BarChart,
  Bar,
  PieChart,
  Pie,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell,
} from "recharts"
import "./Reportes.css"

const COLORES = ["#2563eb", "#10b981", "#f59e0b", "#ef4444", "#8b5cf6"]

const Reportes = () => {
  const [reportes, setReportes] = useState(null)
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarReportes()
  }, [])

  const cargarReportes = async () => {
    try {
      const [generalRes, tendenciasRes] = await Promise.all([
        axios.get("/reportes/general"),
        axios.get("/reportes/tendencias"),
      ])

      setReportes({
        ...generalRes.data,
        tendencias: tendenciasRes.data,
      })
    } catch (error) {
      console.error("Error al cargar reportes:", error)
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
    <div className="reportes-page">
      <h1>Reportes y Métricas</h1>

      <div className="stats-summary">
        <div className="stat-box">
          <h3>Total Incidencias</h3>
          <p className="stat-numero">{reportes.total}</p>
        </div>
        <div className="stat-box">
          <h3>Tiempo Promedio Resolución</h3>
          <p className="stat-numero">
            {reportes.tiempoPromedioResolucion ? `${Math.round(reportes.tiempoPromedioResolucion)}h` : "N/A"}
          </p>
        </div>
      </div>

      <div className="charts-grid">
        <div className="chart-container card">
          <h2>Incidencias por Estado</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={reportes.porEstado}
                dataKey="cantidad"
                nameKey="estado"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label
              >
                {reportes.porEstado.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORES[index % COLORES.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card">
          <h2>Incidencias por Área</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportes.porArea}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="nombre" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#2563eb" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card">
          <h2>Incidencias por Tipo</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={reportes.porTipo} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis dataKey="nombre" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="cantidad" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-container card">
          <h2>Tendencias Mensuales</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={reportes.tendencias}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="mes" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="cantidad" stroke="#f59e0b" strokeWidth={2} name="Incidencias" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default Reportes
