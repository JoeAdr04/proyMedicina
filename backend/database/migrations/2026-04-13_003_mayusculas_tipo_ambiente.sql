BEGIN;

-- Normaliza los tipos de ambiente a MAYUSCULAS.
UPDATE public.ambiente
SET tipo = UPPER(BTRIM(tipo))
WHERE tipo IS NOT NULL
  AND tipo <> UPPER(BTRIM(tipo));

COMMIT;
