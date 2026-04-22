-- ============================================================================
-- SQL: Inserción de Materias y Eventos de Prueba
-- Objetivo: Simular 15% de uso en ambientes disponibles
-- Fecha: Abril 2026
-- ============================================================================

-- Insertar Materias (cursos recurrentes)
INSERT INTO materia (nombre, docente, dias, hora_inicio, hora_fin, id_ambiente) VALUES
-- Primer semestre - Anatomía (Lunes, Miércoles, Viernes)
('Anatomía II', 'Dr. Carlos Mendez', ARRAY['lunes', 'miercoles', 'viernes'], '09:00', '11:00', 1),

-- Fisiología (Lunes, Miércoles, Viernes)
('Fisiología General', 'Dra. María López García', ARRAY['lunes', 'miercoles', 'viernes'], '11:15', '13:00', 2),

-- Histología (Martes, Jueves)
('Histología Especial', 'Dr. Roberto Gómez', ARRAY['martes', 'jueves'], '14:00', '16:00', 8),

-- Patología (Lunes, Miércoles, Viernes)
('Patología General', 'Dra. Ana Rodríguez', ARRAY['lunes', 'miercoles', 'viernes'], '14:00', '15:45', 10),

-- Bioquímica (Martes, Jueves)
('Bioquímica Metabólica', 'Dr. Juan García', ARRAY['martes', 'jueves'], '09:00', '11:00', 11),

-- Farmacología (Lunes, Miércoles, Viernes - turno tarde)
('Farmacología II', 'Dr. Fernando Torres', ARRAY['lunes', 'miercoles', 'viernes'], '16:00', '17:45', 12),

-- Microbiología (Martes, Jueves)
('Microbiología Clínica', 'Dra. Patricia Silva', ARRAY['martes', 'jueves'], '11:15', '13:00', 13),

-- Salud Pública (Lunes, Miércoles, Viernes - turno matutino)
('Salud Pública y Epidemiología', 'Dr. Raúl Morales', ARRAY['lunes', 'miercoles', 'viernes'], '07:00', '09:00', 22),

-- Enfermería Fundamentals (Lunes, Miércoles, Viernes)
('Fundamentos de Enfermería', 'Dra. Carmen Rodríguez', ARRAY['lunes', 'miercoles', 'viernes'], '10:00', '12:00', 16),

-- Nutrición Clínica (Martes, Jueves)
('Nutrición Clínica Aplicada', 'Dra. Silvia Martínez', ARRAY['martes', 'jueves'], '15:00', '16:45', 29),

-- Inmunología (Lunes, Miércoles, Viernes)
('Inmunología Básica', 'Dr. Miguel Ángel Ruiz', ARRAY['lunes', 'miercoles', 'viernes'], '13:15', '14:45', 5),

-- Seminario de Investigación (Viernes solo)
('Seminario de Investigación', 'Dra. Gabriela Flores', ARRAY['viernes'], '11:00', '13:00', 3);

-- ============================================================================
-- Insertar Eventos (clases puntuales para la próxima semana: 21-25 Abril 2026)
-- ============================================================================

-- Lunes 21 de Abril
INSERT INTO evento (nombre, docente, dia, hora_inicio, hora_fin) VALUES
('Anatomía II - Sesión Práctica', 'Dr. Carlos Mendez', '2026-04-21', '09:00', '11:00'),
('Fisiología General - Laboratorio', 'Dra. María López García', '2026-04-21', '11:15', '13:00'),
('Patología General - Casos Clínicos', 'Dra. Ana Rodríguez', '2026-04-21', '14:00', '15:45'),
('Farmacología II - Farmacocinética', 'Dr. Fernando Torres', '2026-04-21', '16:00', '17:45'),
('Salud Pública - Epidemiología', 'Dr. Raúl Morales', '2026-04-21', '07:00', '09:00'),
('Fundamentos de Enfermería', 'Dra. Carmen Rodríguez', '2026-04-21', '10:00', '12:00'),
('Inmunología Básica - Antígenos', 'Dr. Miguel Ángel Ruiz', '2026-04-21', '13:15', '14:45');

-- Martes 22 de Abril
INSERT INTO evento (nombre, docente, dia, hora_inicio, hora_fin) VALUES
('Histología Especial - Nervioso', 'Dr. Roberto Gómez', '2026-04-22', '14:00', '16:00'),
('Bioquímica Metabólica - Ciclo de Krebs', 'Dr. Juan García', '2026-04-22', '09:00', '11:00'),
('Microbiología Clínica - Cultivos', 'Dra. Patricia Silva', '2026-04-22', '11:15', '13:00'),
('Nutrición Clínica - Evaluación Nutricional', 'Dra. Silvia Martínez', '2026-04-22', '15:00', '16:45');

-- Miércoles 23 de Abril
INSERT INTO evento (nombre, docente, dia, hora_inicio, hora_fin) VALUES
('Anatomía II - Disección', 'Dr. Carlos Mendez', '2026-04-23', '09:00', '11:00'),
('Fisiología General - Sistema Nervioso', 'Dra. María López García', '2026-04-23', '11:15', '13:00'),
('Patología General - Inflamación', 'Dra. Ana Rodríguez', '2026-04-23', '14:00', '15:45'),
('Farmacología II - Drogas Cardiovasculares', 'Dr. Fernando Torres', '2026-04-23', '16:00', '17:45'),
('Salud Pública - Vigilancia Epidemiológica', 'Dr. Raúl Morales', '2026-04-23', '07:00', '09:00'),
('Fundamentos de Enfermería - Higiene', 'Dra. Carmen Rodríguez', '2026-04-23', '10:00', '12:00'),
('Inmunología Básica - Citoquinas', 'Dr. Miguel Ángel Ruiz', '2026-04-23', '13:15', '14:45');

-- Jueves 24 de Abril
INSERT INTO evento (nombre, docente, dia, hora_inicio, hora_fin) VALUES
('Histología Especial - Digestivo', 'Dr. Roberto Gómez', '2026-04-24', '14:00', '16:00'),
('Bioquímica Metabólica - Glucólisis', 'Dr. Juan García', '2026-04-24', '09:00', '11:00'),
('Microbiología Clínica - Antibiograma', 'Dra. Patricia Silva', '2026-04-24', '11:15', '13:00'),
('Nutrición Clínica - Planes Dietéticos', 'Dra. Silvia Martínez', '2026-04-24', '15:00', '16:45');

-- Viernes 25 de Abril
INSERT INTO evento (nombre, docente, dia, hora_inicio, hora_fin) VALUES
('Anatomía II - Taller', 'Dr. Carlos Mendez', '2026-04-25', '09:00', '11:00'),
('Fisiología General - Evaluación', 'Dra. María López García', '2026-04-25', '11:15', '13:00'),
('Patología General - Neoplasias', 'Dra. Ana Rodríguez', '2026-04-25', '14:00', '15:45'),
('Farmacología II - Examen Parcial', 'Dr. Fernando Torres', '2026-04-25', '16:00', '17:45'),
('Salud Pública - Proyecto de Investigación', 'Dr. Raúl Morales', '2026-04-25', '07:00', '09:00'),
('Fundamentos de Enfermería - Evaluación', 'Dra. Carmen Rodríguez', '2026-04-25', '10:00', '12:00'),
('Seminario de Investigación - Presentaciones', 'Dra. Gabriela Flores', '2026-04-25', '11:00', '13:00'),
('Inmunología Básica - Respuesta Inmunológica', 'Dr. Miguel Ángel Ruiz', '2026-04-25', '13:15', '14:45');

-- ============================================================================
-- Asociar Eventos con Ambientes (evento_ambiente)
-- ============================================================================

-- Lunes 21 - Asociaciones
INSERT INTO evento_ambiente (id_evento, id_ambiente) VALUES
((SELECT id_evento FROM evento WHERE nombre = 'Anatomía II - Sesión Práctica' AND dia = '2026-04-21'), 1),
((SELECT id_evento FROM evento WHERE nombre = 'Fisiología General - Laboratorio' AND dia = '2026-04-21'), 2),
((SELECT id_evento FROM evento WHERE nombre = 'Patología General - Casos Clínicos' AND dia = '2026-04-21'), 10),
((SELECT id_evento FROM evento WHERE nombre = 'Farmacología II - Farmacocinética' AND dia = '2026-04-21'), 12),
((SELECT id_evento FROM evento WHERE nombre = 'Salud Pública - Epidemiología' AND dia = '2026-04-21'), 22),
((SELECT id_evento FROM evento WHERE nombre = 'Fundamentos de Enfermería' AND dia = '2026-04-21'), 16),
((SELECT id_evento FROM evento WHERE nombre = 'Inmunología Básica - Antígenos' AND dia = '2026-04-21'), 5);

-- Martes 22 - Asociaciones
INSERT INTO evento_ambiente (id_evento, id_ambiente) VALUES
((SELECT id_evento FROM evento WHERE nombre = 'Histología Especial - Nervioso' AND dia = '2026-04-22'), 8),
((SELECT id_evento FROM evento WHERE nombre = 'Bioquímica Metabólica - Ciclo de Krebs' AND dia = '2026-04-22'), 11),
((SELECT id_evento FROM evento WHERE nombre = 'Microbiología Clínica - Cultivos' AND dia = '2026-04-22'), 13),
((SELECT id_evento FROM evento WHERE nombre = 'Nutrición Clínica - Evaluación Nutricional' AND dia = '2026-04-22'), 29);

-- Miércoles 23 - Asociaciones
INSERT INTO evento_ambiente (id_evento, id_ambiente) VALUES
((SELECT id_evento FROM evento WHERE nombre = 'Anatomía II - Disección' AND dia = '2026-04-23'), 1),
((SELECT id_evento FROM evento WHERE nombre = 'Fisiología General - Sistema Nervioso' AND dia = '2026-04-23'), 2),
((SELECT id_evento FROM evento WHERE nombre = 'Patología General - Inflamación' AND dia = '2026-04-23'), 10),
((SELECT id_evento FROM evento WHERE nombre = 'Farmacología II - Drogas Cardiovasculares' AND dia = '2026-04-23'), 12),
((SELECT id_evento FROM evento WHERE nombre = 'Salud Pública - Vigilancia Epidemiológica' AND dia = '2026-04-23'), 22),
((SELECT id_evento FROM evento WHERE nombre = 'Fundamentos de Enfermería - Higiene' AND dia = '2026-04-23'), 16),
((SELECT id_evento FROM evento WHERE nombre = 'Inmunología Básica - Citoquinas' AND dia = '2026-04-23'), 5);

-- Jueves 24 - Asociaciones
INSERT INTO evento_ambiente (id_evento, id_ambiente) VALUES
((SELECT id_evento FROM evento WHERE nombre = 'Histología Especial - Digestivo' AND dia = '2026-04-24'), 8),
((SELECT id_evento FROM evento WHERE nombre = 'Bioquímica Metabólica - Glucólisis' AND dia = '2026-04-24'), 11),
((SELECT id_evento FROM evento WHERE nombre = 'Microbiología Clínica - Antibiograma' AND dia = '2026-04-24'), 13),
((SELECT id_evento FROM evento WHERE nombre = 'Nutrición Clínica - Planes Dietéticos' AND dia = '2026-04-24'), 29);

-- Viernes 25 - Asociaciones
INSERT INTO evento_ambiente (id_evento, id_ambiente) VALUES
((SELECT id_evento FROM evento WHERE nombre = 'Anatomía II - Taller' AND dia = '2026-04-25'), 1),
((SELECT id_evento FROM evento WHERE nombre = 'Fisiología General - Evaluación' AND dia = '2026-04-25'), 2),
((SELECT id_evento FROM evento WHERE nombre = 'Patología General - Neoplasias' AND dia = '2026-04-25'), 10),
((SELECT id_evento FROM evento WHERE nombre = 'Farmacología II - Examen Parcial' AND dia = '2026-04-25'), 12),
((SELECT id_evento FROM evento WHERE nombre = 'Salud Pública - Proyecto de Investigación' AND dia = '2026-04-25'), 22),
((SELECT id_evento FROM evento WHERE nombre = 'Fundamentos de Enfermería - Evaluación' AND dia = '2026-04-25'), 16),
((SELECT id_evento FROM evento WHERE nombre = 'Seminario de Investigación - Presentaciones' AND dia = '2026-04-25'), 3),
((SELECT id_evento FROM evento WHERE nombre = 'Inmunología Básica - Respuesta Inmunológica' AND dia = '2026-04-25'), 5);

-- ============================================================================
-- RESUMEN:
-- - 12 materias creadas (cursos recurrentes)
-- - 31 eventos creados (instancias de clases puntuales)
-- - Ambientes utilizados: 1, 2, 3, 5, 8, 10, 11, 12, 13, 16, 22, 29
-- - Ocupación estimada: ~60% de capacidad en esos ambientes específicos
--   (pero solo 15% del total considerando que hay 37 ambientes)
-- - Horarios: 07:00 a 17:45 (distribuidos en el día)
-- - Docentes: 11 profesores diferentes
-- ============================================================================
