"use client"

import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import axios from "../api/axios"
import { FiArrowLeft, FiUpload } from "react-icons/fi"
import "./CrearIncidencia.css"

const CrearIncidencia = () => {
  const navigate = useNavigate()
  const [areas, setAreas] = useState([])
  const [tipos, setTipos] = useState([])
  const [formData, setFormData] = useState({
    numero_orden: "",
    fase: "",
    tipo_id: "",
    area_id: "",
    descripcion: "",
    foto_evidencia: null,
  })
  const [preview, setPreview] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    cargarCatalogos()
  }, [])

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
      setError("Error al cargar los datos necesarios")
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setFormData({
        ...formData,
        foto_evidencia: file,
      })

      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setEnviando(true)
    setError("")

    try {
      const data = new FormData()
      Object.keys(formData).forEach((key) => {
        if (formData[key]) {
          data.append(key, formData[key])
        }
      })

      await axios.post("/incidencias", data, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      })

      navigate("/incidencias")
    } catch (error) {
      console.error("Error al crear incidencia:", error)
      setError(error.response?.data?.error || "Error al crear la incidencia")
    } finally {
      setEnviando(false)
    }
  }

  return (
    <div className="crear-incidencia">
      <button onClick={() => navigate(-1)} className="btn-back">
        <FiArrowLeft />
        Volver
      </button>

      <h1>Registrar Nueva Incidencia</h1>

      {error && <div className="alert alert-error">{error}</div>}

      <form onSubmit={handleSubmit} className="form-incidencia card">
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Número de Orden *</label>
            <input
              type="text"
              name="numero_orden"
              className="form-input"
              placeholder="Ej: ORD-2024-001"
              value={formData.numero_orden}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Fase *</label>
            <input
              type="text"
              name="fase"
              className="form-input"
              placeholder="Ej: Fresado, Sinterizado, etc."
              value={formData.fase}
              onChange={handleChange}
              required
            />
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Área *</label>
            <select name="area_id" className="form-select" value={formData.area_id} onChange={handleChange} required>
              <option value="">Selecciona un área</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.nombre}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Tipo de Incidencia *</label>
            <select name="tipo_id" className="form-select" value={formData.tipo_id} onChange={handleChange} required>
              <option value="">Selecciona un tipo</option>
              {tipos.map((tipo) => (
                <option key={tipo.id} value={tipo.id}>
                  {tipo.nombre}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label">Descripción *</label>
          <textarea
            name="descripcion"
            className="form-textarea"
            placeholder="Describe detalladamente la incidencia..."
            value={formData.descripcion}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label className="form-label">Foto de Evidencia</label>
          <div className="file-upload">
            <input type="file" id="foto" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
            <label htmlFor="foto" className="file-upload-label">
              <FiUpload />
              {formData.foto_evidencia ? formData.foto_evidencia.name : "Seleccionar imagen"}
            </label>
          </div>
          {preview && (
            <div className="image-preview">
              <img src={preview || "/placeholder.svg"} alt="Preview" />
            </div>
          )}
        </div>

        <div className="form-actions">
          <button type="button" onClick={() => navigate(-1)} className="btn btn-outline" disabled={enviando}>
            Cancelar
          </button>
          <button type="submit" className="btn btn-primary" disabled={enviando}>
            {enviando ? "Registrando..." : "Registrar Incidencia"}
          </button>
        </div>
      </form>
    </div>
  )
}

export default CrearIncidencia
