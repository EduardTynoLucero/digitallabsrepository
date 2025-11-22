-- Base de datos para sistema de gestión de incidencias

CREATE DATABASE IF NOT EXISTS laboratorio_incidencias;
USE laboratorio_incidencias;

-- Tabla de usuarios
CREATE TABLE usuarios (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  rol ENUM('tecnico', 'supervisor', 'coordinador') NOT NULL,
  area VARCHAR(50),
  foto_perfil VARCHAR(255),
  activo BOOLEAN DEFAULT TRUE,
  creado_en TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Tabla de áreas
CREATE TABLE areas (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  supervisor_id INT,
  FOREIGN KEY (supervisor_id) REFERENCES usuarios(id)
);

-- Tabla de tipos de incidencias
CREATE TABLE tipos_incidencia (
  id INT PRIMARY KEY AUTO_INCREMENT,
  nombre VARCHAR(50) NOT NULL,
  descripcion TEXT
);

-- Tabla de incidencias
CREATE TABLE incidencias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  numero_orden VARCHAR(50) NOT NULL,
  fase VARCHAR(100) NOT NULL,
  tipo_id INT NOT NULL,
  descripcion TEXT NOT NULL,
  foto_evidencia VARCHAR(255),
  estado ENUM('pendiente', 'en_correccion', 'resuelta', 'cerrada') DEFAULT 'pendiente',
  area_id INT NOT NULL,
  creador_id INT NOT NULL,
  responsable_id INT,
  supervisor_id INT,
  causa_raiz TEXT,
  accion_correctiva TEXT,
  fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  fecha_actualizacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  fecha_resolucion TIMESTAMP NULL,
  FOREIGN KEY (tipo_id) REFERENCES tipos_incidencia(id),
  FOREIGN KEY (area_id) REFERENCES areas(id),
  FOREIGN KEY (creador_id) REFERENCES usuarios(id),
  FOREIGN KEY (responsable_id) REFERENCES usuarios(id),
  FOREIGN KEY (supervisor_id) REFERENCES usuarios(id)
);

-- Tabla de historial de cambios
CREATE TABLE historial_incidencias (
  id INT PRIMARY KEY AUTO_INCREMENT,
  incidencia_id INT NOT NULL,
  usuario_id INT NOT NULL,
  accion VARCHAR(100) NOT NULL,
  descripcion TEXT,
  estado_anterior VARCHAR(50),
  estado_nuevo VARCHAR(50),
  fecha TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (incidencia_id) REFERENCES incidencias(id),
  FOREIGN KEY (usuario_id) REFERENCES usuarios(id)
);

-- Índices para mejorar rendimiento
CREATE INDEX idx_incidencias_estado ON incidencias(estado);
CREATE INDEX idx_incidencias_area ON incidencias(area_id);
CREATE INDEX idx_incidencias_fecha ON incidencias(fecha_creacion);
CREATE INDEX idx_incidencias_creador ON incidencias(creador_id);
