"use client"

import { useState, useEffect } from "react"
import { Link } from "react-router-dom"
import axios from "../api/axios"
import { FiPlusCircle, FiFilter, FiSearch } from "react-icons/fi"
import "./Incidencias.css"

const Incidencias = () => {
  const [incidencias, setIncidencias] = useState([])
  const [areas, setAreas] = useState([])
  const [tipos, setTipos] = useState([])
  const [filtros, setFiltros] = useState({
    estado: "",
    area_id: "",
    tipo_id: "",
    busqueda: "",
  })
  const [cargando, setCargando] = useState(true)

  useEffect(() => {
    cargarCatalogos()
    cargarIncidencias()
  }, [filtros.estado, filtros.area_id, filtros.tipo_id])

  const cargarCatalogos = async () => {
    try {
      const [areasRes, tiposRes] = await Promise.all([
        axios.get("/catalogos/areas"),
        axios.get("/catalogos/tipos-incidencia"),
      ])
      setAreas(areasRes.data)
      setTipos(tiposRes.data)
    } catch (error) {
      console.error("Error al cargar catálogos:", error)
    }
  }

  const cargarIncidencias = async () => {
    try {
      setCargando(true)
      const params = new URLSearchParams()
      if (filtros.estado) params.append("estado", filtros.estado)
      if (filtros.area_id) params.append("area_id", filtros.area_id)
      if (filtros.tipo_id) params.append("tipo_id", filtros.tipo_id)

      const response = await axios.get(`/incidencias?${params}`)
      setIncidencias(response.data)
    } catch (error) {
      console.error("Error al cargar incidencias:", error)
    } finally {
      setCargando(false)
    }
  }

  const handleFiltroChange = (e) => {
    setFiltros({
      ...filtros,
      [e.target.name]: e.target.value,
    })
  }

  const limpiarFiltros = () => {
    setFiltros({
      estado: "",
      area_id: "",
      tipo_id: "",
      busqueda: "",
    })
  }

  const incidenciasFiltradas = incidencias.filter((incidencia) => {
    if (!filtros.busqueda) return true
    const busqueda = filtros.busqueda.toLowerCase()
    return (
      incidencia.numero_orden.toLowerCase().includes(busqueda) ||
      incidencia.descripcion.toLowerCase().includes(busqueda) ||
      incidencia.tipo_nombre.toLowerCase().includes(busqueda)
    )
  })

  return (
    <div className="incidencias-page">
      <div className="page-header">
        <h1>Gestión de Incidencias</h1>
        <Link to="/incidencias/nueva" className="btn btn-primary">
          <FiPlusCircle />
          Nueva Incidencia
        </Link>
      </div>

      <div className="filtros-container card">
        <div className="filtros-header">
          <FiFilter />
          <h3>Filtros</h3>
        </div>

        <div className="filtros-grid">
          <div className="form-group">
            <label className="form-label">Buscar</label>
            <div className="search-input">
              <FiSearch />
              <input
                type="text"
                name="busqueda"
                className="form-input"
                placeholder="Número de orden, descripción..."
                value={filtros.busqueda}
                onChange={handleFiltroChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Estado</label>
            <select name="estado" className="form-select" value={filtros.estado} onChange={handleFiltroChange}>
              <option value="">Todos</option>
              <option value="pendiente">Pendiente</option>
              <option value="en_correccion">En Corrección</option>
              <option value="resuelta">Resuelta</option>
              <option value="cerrada">Cerrada</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Área</label>
            <select name="area_id" className="form-select" value={filtros.area_id} onChange={handleFiltroChange}>
              <option value="">Todas</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tipo</label>
            <select name="tipo_id" className="form-select" value={filtros.tipo_id} onChange={handleFiltroChange}>
              <option value="">Todos</option>
              {tipos.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <button onClick={limpiarFiltros} className="btn btn-outline">
          Limpiar Filtros
        </button>
      </div>

      {cargando ? (
        <div className="loading">
          <div className="spinner" />
        </div>
      ) : (
        <div className="incidencias-grid">
          {incidenciasFiltradas.length === 0 ? (
            <div className="empty-state card">
              <p>No se encontraron incidencias</p>
            </div>
          ) : (
            incidenciasFiltradas.map((incidencia) => (
              <Link key={incidencia.id} to={`/incidencias/${incidencia.id}`} className="incidencia-card card">
                <div className="incidencia-header">
                  <span className="incidencia-orden">#{incidencia.numero_orden}</span>
                  <span className={`badge badge-${incidencia.estado}`}>{incidencia.estado.replace("_", " ")}</span>
                </div>
                <h3 className="incidencia-tipo">{incidencia.tipo_nombre}</h3>
                <p className="incidencia-descripcion">{incidencia.descripcion}</p>
                <div className="incidencia-info">
                  <span className="info-item">
                    <strong>Área:</strong> {incidencia.area_nombre}
                  </span>
                  <span className="info-item">
                    <strong>Fase:</strong> {incidencia.fase}
                  </span>
                  <span className="info-item">
                    <strong>Creado:</strong> {new Date(incidencia.fecha_creacion).toLocaleDateString("es-ES")}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>
      )}
    </div>
  )
}

export default Incidencias
