-- Datos iniciales para el sistema

USE laboratorio_incidencias;

-- Insertar tipos de incidencias
INSERT INTO tipos_incidencia (nombre, descripcion) VALUES
('Margen incompleto', 'Problema con los márgenes de la pieza dental'),
('Falta de material', 'Material insuficiente o no disponible'),
('Fractura', 'Pieza dental fracturada'),
('Retraso', 'Retraso en el proceso de producción'),
('Color incorrecto', 'Problema con el color de la pieza'),
('Ajuste inadecuado', 'Pieza no ajusta correctamente'),
('Defecto estético', 'Problema estético en la pieza'),
('Error de diseño', 'Error en el diseño CAD/CAM');

-- Insertar áreas
INSERT INTO areas (nombre) VALUES
('Diseño'),
('Fresado'),
('Sinterizado'),
('Maquillaje'),
('Pulido'),
('Control de Calidad'),
('Empaque');

-- Insertar usuario administrador (password: admin123 - hasheada)
INSERT INTO usuarios (nombre, email, password, rol) VALUES
('Administrador', 'admin@digitallabs.com', '$2b$10$rXK7YqTkMZqZqHJQZQJQZO7YqTkMZqZqHJQZQJQZO7YqTkMZqZqH', 'coordinador');
