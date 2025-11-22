"use client";

import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import axios from "../api/axios";
import { FiArrowLeft, FiClock, FiUser } from "react-icons/fi";
import "./DetalleIncidencia.css";

/* ====== etiquetas bonitas ====== */
const ESTADO_LABEL = {
  pendiente: "Pendiente",
  en_correccion: "En corrección",
  resuelta: "Resuelta",
  cerrada: "Cerrada",
};

const FIELD_LABEL = {
  estado: "Estado",
  responsable_id: "Responsable",
  causa_raiz: "Causa raíz",
  accion_correctiva: "Acción correctiva",
};

/* ====== helpers ====== */
function safeParseJSON(value) {
  if (value == null) return null;
  if (typeof value === "object") return value;
  if (typeof value !== "string") return null;
  try {
    const trimmed = value.trim();
    if (!trimmed || (!trimmed.startsWith("{") && !trimmed.startsWith("["))) return null;
    return JSON.parse(trimmed);
  } catch {
    return null;
  }
}

const DetalleIncidencia = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { usuario } = useAuth();

  const [incidencia, setIncidencia] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [actualizacion, setActualizacion] = useState({
    estado: "",
    responsable_id: "",
    causa_raiz: "",
    accion_correctiva: "",
  });
  const [cargando, setCargando] = useState(true);
  const [enviando, setEnviando] = useState(false);

  const puedeEditar = usuario?.rol === "supervisor" || usuario?.rol === "coordinador";

  useEffect(() => {
    cargarDatos();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const cargarDatos = async () => {
    try {
      const [incidenciaRes, historialRes, usuariosRes] = await Promise.all([
        axios.get(`/incidencias/${id}`),
        axios.get(`/incidencias/${id}/historial`),
        puedeEditar ? axios.get("/catalogos/usuarios") : Promise.resolve({ data: [] }),
      ]);

      setIncidencia(incidenciaRes.data);
      setHistorial(historialRes.data || []);
      setUsuarios(usuariosRes.data || []);

      setActualizacion({
        estado: incidenciaRes.data.estado,
        responsable_id: incidenciaRes.data.responsable_id || "",
        causa_raiz: incidenciaRes.data.causa_raiz || "",
        accion_correctiva: incidenciaRes.data.accion_correctiva || "",
      });
    } catch (error) {
      console.error("Error al cargar incidencia:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
    } finally {
      setCargando(false);
    }
  };

  const handleChange = (e) => {
    setActualizacion({
      ...actualizacion,
      [e.target.name]: e.target.value,
    });
  };

  const handleActualizar = async (e) => {
    e.preventDefault();
    setEnviando(true);

    try {
      await axios.put(`/incidencias/${id}`, actualizacion);
      await cargarDatos();
      alert("Incidencia actualizada exitosamente");
    } catch (error) {
      console.error("Error al actualizar incidencia:", {
        status: error.response?.status,
        data: error.response?.data,
        message: error.message,
      });
      alert("Error al actualizar la incidencia");
    } finally {
      setEnviando(false);
    }
  };

  /* ====== render bonito de la descripción del historial ====== */
  const renderDescripcion = (raw) => {
    const obj = safeParseJSON(raw);

    // Si no es JSON válido, muestra texto simple
    if (!obj) {
      const txt = String(raw || "").trim();
      if (!txt) return null;
      return <p className="historial-descripcion">{txt}</p>;
    }

    // Convertir pares clave-valor con etiquetas en español
    const entries = Object.entries(obj).filter(([k]) => FIELD_LABEL[k]);

    if (entries.length === 0) {
      // JSON sin campos mapeados → pretty print corto
      return <pre className="historial-json">{JSON.stringify(obj, null, 2)}</pre>;
    }

    return (
      <dl className="historial-kv">
        {entries.map(([key, value]) => {
          let pretty = value;

          if (key === "estado") {
            const etiqueta = ESTADO_LABEL[String(value)] || String(value);
            pretty = <span className={`badge badge-${value}`}>{etiqueta}</span>;
          }

          if (key === "responsable_id") {
            const idVal = Number(value);
            const u = usuarios.find((x) => Number(x.id) === idVal);
            pretty = u ? `${u.nombre} (${u.rol})` : (value ? `ID ${value}` : "Sin asignar");
          }

          return (
            <div key={key} className="kv-row">
              <dt>{FIELD_LABEL[key]}</dt>
              <dd>{pretty ?? "—"}</dd>
            </div>
          );
        })}
      </dl>
    );
  };

  if (cargando) {
    return (
      <div className="loading">
        <div className="spinner" />
      </div>
    );
  }

  if (!incidencia) {
    return <div>Incidencia no encontrada</div>;
  }

  const API_BASE =
    (process.env.REACT_APP_API_URL ||
      process.env.NEXT_PUBLIC_API_URL ||
      (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_URL) ||
      "http://localhost:5000/api").replace(/\/+$/, "");

  const UPLOADS_BASE = API_BASE.replace(/\/api$/, ""); // http://localhost:5000

  return (
    <div className="detalle-incidencia">
      <button onClick={() => navigate(-1)} className="btn-back">
        <FiArrowLeft />
        Volver
      </button>

      <div className="detalle-header">
        <div>
          <h1>Incidencia #{incidencia.numero_orden}</h1>
          <span className={`badge badge-${incidencia.estado}`}>
            {ESTADO_LABEL[incidencia.estado] || incidencia.estado.replace("_", " ")}
          </span>
        </div>
      </div>

      <div className="detalle-grid">
        <div className="detalle-principal card">
          <h2>Información General</h2>

          <div className="detalle-campo">
            <label>Tipo de Incidencia</label>
            <p>{incidencia.tipo_nombre}</p>
          </div>

          <div className="detalle-campo">
            <label>Descripción</label>
            <p>{incidencia.descripcion}</p>
          </div>

          <div className="detalle-row">
            <div className="detalle-campo">
              <label>Área</label>
              <p>{incidencia.area_nombre}</p>
            </div>

            <div className="detalle-campo">
              <label>Fase</label>
              <p>{incidencia.fase}</p>
            </div>
          </div>

          <div className="detalle-row">
            <div className="detalle-campo">
              <label>Creado por</label>
              <p className="con-icono">
                <FiUser />
                {incidencia.creador_nombre}
              </p>
            </div>

            <div className="detalle-campo">
              <label>Fecha de creación</label>
              <p className="con-icono">
                <FiClock />
                {new Date(incidencia.fecha_creacion).toLocaleString("es-ES")}
              </p>
            </div>
          </div>

          {incidencia.responsable_nombre && (
            <div className="detalle-campo">
              <label>Responsable asignado</label>
              <p>{incidencia.responsable_nombre}</p>
            </div>
          )}

          {incidencia.foto_evidencia && (
            <div className="detalle-campo">
              <label>Evidencia fotográfica</label>
              <div className="foto-evidencia">
                <img
                  src={`${UPLOADS_BASE}/uploads/${incidencia.foto_evidencia}`}
                  alt="Evidencia"
                />
              </div>
            </div>
          )}
        </div>

        {puedeEditar && (
          <div className="detalle-acciones card">
            <h2>Gestionar Incidencia</h2>

            <form onSubmit={handleActualizar}>
              <div className="form-group">
                <label className="form-label">Estado</label>
                <select
                  name="estado"
                  className="form-select"
                  value={actualizacion.estado}
                  onChange={handleChange}
                >
                  <option value="pendiente">Pendiente</option>
                  <option value="en_correccion">En Corrección</option>
                  <option value="resuelta">Resuelta</option>
                  <option value="cerrada">Cerrada</option>
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Asignar responsable</label>
                <select
                  name="responsable_id"
                  className="form-select"
                  value={actualizacion.responsable_id}
                  onChange={handleChange}
                >
                  <option value="">Sin asignar</option>
                  {usuarios.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.nombre} ({u.rol})
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Causa raíz</label>
                <textarea
                  name="causa_raiz"
                  className="form-textarea"
                  placeholder="Describe la causa raíz del problema..."
                  value={actualizacion.causa_raiz}
                  onChange={handleChange}
                />
              </div>

              <div className="form-group">
                <label className="form-label">Acción correctiva</label>
                <textarea
                  name="accion_correctiva"
                  className="form-textarea"
                  placeholder="Describe la acción correctiva tomada..."
                  value={actualizacion.accion_correctiva}
                  onChange={handleChange}
                />
              </div>

              <button type="submit" className="btn btn-primary btn-block" disabled={enviando}>
                {enviando ? "Actualizando..." : "Actualizar Incidencia"}
              </button>
            </form>
          </div>
        )}
      </div>

      <div className="historial-section card">
        <h2>Historial de Cambios</h2>

        {historial.length === 0 ? (
          <p className="empty-historial">No hay cambios registrados</p>
        ) : (
          <div className="historial-lista">
            {historial.map((item) => (
              <div key={item.id} className="historial-item">
                <div className="historial-punto" />
                <div className="historial-contenido">
                  <div className="historial-header">
                    <strong>{item.usuario_nombre}</strong>
                    <span className="historial-fecha">
                      {new Date(item.fecha).toLocaleString("es-ES")}
                    </span>
                  </div>
                  <p className="historial-accion">{item.accion}</p>
                  {item.descripcion && renderDescripcion(item.descripcion)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DetalleIncidencia;
