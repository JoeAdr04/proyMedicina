BEGIN;

-- 1) Las PKs id en activo/usuarios ya son IDENTITY; no se altera secuencia.

-- 2) Mejora rendimiento para joins por llaves foraneas frecuentes.
CREATE INDEX IF NOT EXISTS activo_id_ambiente_idx ON public.activo (id_ambiente);
CREATE INDEX IF NOT EXISTS materia_id_ambiente_idx ON public.materia (id_ambiente);

-- 3) Valida coherencia de rangos de horario cuando ambas horas existen.
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'evento_hora_rango_chk'
      AND conrelid = 'public.evento'::regclass
  ) THEN
    ALTER TABLE public.evento
      ADD CONSTRAINT evento_hora_rango_chk
      CHECK (hora_inicio IS NULL OR hora_fin IS NULL OR hora_fin > hora_inicio);
  END IF;
END$$;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM pg_constraint
    WHERE conname = 'materia_hora_rango_chk'
      AND conrelid = 'public.materia'::regclass
  ) THEN
    ALTER TABLE public.materia
      ADD CONSTRAINT materia_hora_rango_chk
      CHECK (hora_inicio IS NULL OR hora_fin IS NULL OR hora_fin > hora_inicio);
  END IF;
END$$;

-- 4) Evita duplicados por correo ignorando mayusculas/minusculas.
CREATE UNIQUE INDEX IF NOT EXISTS usuarios_correo_lower_uidx ON public.usuarios (LOWER(correo));

COMMIT;
