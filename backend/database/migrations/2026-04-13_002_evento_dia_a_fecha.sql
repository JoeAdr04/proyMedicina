BEGIN;

-- Convierte la columna de VARCHAR a DATE solo si todavia no es DATE.
DO $$
DECLARE
  dia_type TEXT;
  invalid_count INTEGER;
BEGIN
  SELECT data_type INTO dia_type
  FROM information_schema.columns
  WHERE table_schema = 'public'
    AND table_name = 'evento'
    AND column_name = 'dia';

  IF dia_type = 'date' THEN
    RETURN;
  END IF;

  SELECT COUNT(*) INTO invalid_count
  FROM public.evento
  WHERE dia IS NOT NULL
    AND BTRIM(dia) <> ''
    AND NOT (
      dia ~ '^\d{4}-\d{2}-\d{2}$' OR
      dia ~ '^\d{2}/\d{2}/\d{4}$' OR
      dia ~ '^\d{2}-\d{2}-\d{4}$'
    );

  IF invalid_count > 0 THEN
    RAISE EXCEPTION 'Hay % valor(es) en evento.dia que no se pueden convertir a fecha. Limpia esos datos y reintenta.', invalid_count;
  END IF;

  ALTER TABLE public.evento
    ALTER COLUMN dia TYPE DATE
    USING (
      CASE
        WHEN dia IS NULL OR BTRIM(dia) = '' THEN NULL
        WHEN dia ~ '^\d{4}-\d{2}-\d{2}$' THEN dia::DATE
        WHEN dia ~ '^\d{2}/\d{2}/\d{4}$' THEN TO_DATE(dia, 'DD/MM/YYYY')
        WHEN dia ~ '^\d{2}-\d{2}-\d{4}$' THEN TO_DATE(dia, 'DD-MM-YYYY')
        ELSE NULL
      END
    );
END$$;

COMMIT;
