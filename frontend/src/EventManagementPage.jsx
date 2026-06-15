import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import InlineWeekSummary from './InlineWeekSummary';
import './styles/eventManagement.css';
import FilterDropdown from './components/FilterDropdown';
import MetricCard from './components/MetricCard';
import ModalShell from './components/ModalShell';
import { getHorarioSemanal, listAmbientes } from './services/ambientesService';
import { listActivosByAmbiente } from './services/activosService';
import {
  getDefaultEndTimeFromStart,
  getDayBucketForDate,
  hasTimeOverlap,
  isTimeRangeValid,
  parseDateKey,
  parseTimeToMinutes
} from './utils/dateTime';

const PREFERRED_AREA_ORDER = [
  'morfologicas',
  'nutricion',
  'piso 3',
  'piso 4',
  'piso 5',
  'piso 6',
  'piso 7',
  'piso 8',
  'piso 10',
  'piso 11',
  'piso 12',
  'piso 13'
];

function normalizeText(value) {
  return String(value || '').trim().toLowerCase();
}

function getCapacity(value) {
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

function EventManagementPage() {
  const navigate = useNavigate();
  const [ambientes, setAmbientes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedArea, setSelectedArea] = useState('Todas');
  const [selectedType, setSelectedType] = useState('Todas');
  const [sortOrder, setSortOrder] = useState('desc');
  const [selectedAmbienteIds, setSelectedAmbienteIds] = useState([]);
  const [inlineScheduleAmbienteId, setInlineScheduleAmbienteId] = useState(null);
  const [availabilityDate, setAvailabilityDate] = useState('');
  const [availabilityStartTime, setAvailabilityStartTime] = useState('');
  const [availabilityEndTime, setAvailabilityEndTime] = useState('');
  const [availabilityFilter, setAvailabilityFilter] = useState(null);
  const [availabilityLoading, setAvailabilityLoading] = useState(false);
  const [availabilityError, setAvailabilityError] = useState('');
  const [availabilityDialogOpen, setAvailabilityDialogOpen] = useState(false);
  const [inlineActivos, setInlineActivos] = useState([]);
  const [inlineActivosLoading, setInlineActivosLoading] = useState(false);
  const [inlineActivosError, setInlineActivosError] = useState('');
  const scheduleCacheRef = useRef(new Map());
  const availabilityRequestRef = useRef(0);

  useEffect(() => {
    try {
      const stored = localStorage.getItem('selectedAmbienteIds');
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          setSelectedAmbienteIds(parsed);
        }
      }
    } catch {
      // Ignorar errores de parsing
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('selectedAmbienteIds', JSON.stringify(selectedAmbienteIds));
  }, [selectedAmbienteIds]);

  useEffect(() => {
    let active = true;

    async function loadAmbientes() {
      try {
        setLoading(true);
        setError('');
        const data = await listAmbientes();
        if (active) {
          setAmbientes(data);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'No se pudieron cargar los ambientes.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadAmbientes();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    async function loadInlineActivos() {
      if (!inlineScheduleAmbienteId) {
        if (active) {
          setInlineActivos([]);
          setInlineActivosError('');
          setInlineActivosLoading(false);
        }
        return;
      }

      try {
        setInlineActivosLoading(true);
        setInlineActivosError('');
        const payload = await listActivosByAmbiente(inlineScheduleAmbienteId);

        if (active) {
          setInlineActivos(payload);
        }
      } catch (requestError) {
        if (active) {
          setInlineActivos([]);
          setInlineActivosError(requestError.message || 'No se pudieron cargar los activos del ambiente.');
        }
      } finally {
        if (active) {
          setInlineActivosLoading(false);
        }
      }
    }

    loadInlineActivos();

    return () => {
      active = false;
    };
  }, [inlineScheduleAmbienteId]);

  const normalizedAmbientes = useMemo(() => {
    const areaRankMap = new Map(PREFERRED_AREA_ORDER.map((areaName, index) => [areaName, index]));

    const filtered = ambientes.filter((ambiente) => {
      const area = normalizeText(ambiente.area);
      const tipo = normalizeText(ambiente.tipo);
      const matchesArea = selectedArea === 'Todas' || area === normalizeText(selectedArea);
      const matchesType = selectedType === 'Todas' || tipo === normalizeText(selectedType);
      return matchesArea && matchesType;
    });

    filtered.sort((left, right) => {
      const leftArea = normalizeText(left.area);
      const rightArea = normalizeText(right.area);
      const leftAreaRank = areaRankMap.has(leftArea) ? areaRankMap.get(leftArea) : Number.MAX_SAFE_INTEGER;
      const rightAreaRank = areaRankMap.has(rightArea) ? areaRankMap.get(rightArea) : Number.MAX_SAFE_INTEGER;

      if (leftAreaRank !== rightAreaRank) {
        return leftAreaRank - rightAreaRank;
      }

      if (leftArea !== rightArea) {
        return leftArea.localeCompare(rightArea);
      }

      const leftCapacity = getCapacity(left.capacidad);
      const rightCapacity = getCapacity(right.capacidad);
      const capacitySort = sortOrder === 'desc' ? rightCapacity - leftCapacity : leftCapacity - rightCapacity;

      if (capacitySort !== 0) {
        return capacitySort;
      }

      return String(left.nombre || '').localeCompare(String(right.nombre || ''));
    });

    return filtered;
  }, [ambientes, selectedArea, selectedType, sortOrder]);

  const areaOptions = useMemo(() => {
    const uniqueAreas = Array.from(
      new Set(
        ambientes
          .map((item) => String(item.area || '').trim())
          .filter((value) => value.length > 0)
      )
    );

    const byNormalizedArea = new Map(uniqueAreas.map((area) => [normalizeText(area), area]));

    const orderedPreferredAreas = PREFERRED_AREA_ORDER
      .map((areaName) => byNormalizedArea.get(normalizeText(areaName)) || areaName)
      .filter((areaName, index, source) => source.indexOf(areaName) === index);

    const preferredNormalized = new Set(orderedPreferredAreas.map((area) => normalizeText(area)));
    const extraAreas = uniqueAreas
      .filter((area) => !preferredNormalized.has(normalizeText(area)))
      .sort((a, b) => a.localeCompare(b));

    return ['Todas', ...orderedPreferredAreas, ...extraAreas];
  }, [ambientes]);

  const typeOptions = useMemo(() => {
    const uniqueTypes = Array.from(
      new Set(
        ambientes
          .map((item) => String(item.tipo || '').trim().toLowerCase())
          .filter((value) => value.length > 0)
      )
    ).sort((a, b) => a.localeCompare(b));

    return ['Todas', ...uniqueTypes];
  }, [ambientes]);

  const capacitySummary = useMemo(() => {
    if (!normalizedAmbientes.length) {
      return { total: 0, max: 0 };
    }

    const total = normalizedAmbientes.reduce((sum, item) => sum + getCapacity(item.capacidad), 0);
    const max = Math.max(...normalizedAmbientes.map((item) => getCapacity(item.capacidad)));

    return { total, max };
  }, [normalizedAmbientes]);

  const selectedCapacityTotal = useMemo(() => {
    if (!selectedAmbienteIds.length) {
      return 0;
    }

    const selectedIdSet = new Set(selectedAmbienteIds);
    return ambientes
      .filter((ambiente) => selectedIdSet.has(ambiente.id))
      .reduce((sum, ambiente) => sum + getCapacity(ambiente.capacidad), 0);
  }, [ambientes, selectedAmbienteIds]);

  function toggleAmbienteSelection(ambienteId) {
    setSelectedAmbienteIds((currentIds) => {
      if (currentIds.includes(ambienteId)) {
        return currentIds.filter((id) => id !== ambienteId);
      }
      return [...currentIds, ambienteId];
    });
  }

  function clearSelectedAmbientes() {
    setSelectedAmbienteIds([]);
  }

  function goToRegistrarEvento() {
    const params = new URLSearchParams();
    const dateKey = parseDateKey(availabilityDate);
    const startMinutes = parseTimeToMinutes(availabilityStartTime);
    const endMinutes = parseTimeToMinutes(availabilityEndTime);

    if (selectedAmbienteIds.length) {
      params.set('ambientes', selectedAmbienteIds.join(','));
    }

    if (dateKey && isTimeRangeValid(startMinutes, endMinutes)) {
      params.set('dia', dateKey);
      params.set('hora_inicio', availabilityStartTime);
      params.set('hora_fin', availabilityEndTime);
    }

    const query = params.toString();
    navigate(query ? `/registrar-evento?${query}` : '/registrar-evento');
  }

  function goToHorarioSemanal(ambienteId) {
    const params = new URLSearchParams({
      ambiente: String(ambienteId)
    });

    navigate(`/horario-semanal?${params.toString()}`);
  }

  function scrollToInlineSchedule() {
    const section = document.getElementById('inline-schedule-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function scrollToListAndFilters() {
    const section = document.getElementById('lista-filtros-section');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function goToEventosLista() {
    navigate('/eventos');
  }

  function goToRegistrarMateria() {
    navigate('/registrar-materia');
  }

  function goHome() {
    navigate('/panel');
  }

  function openAvailabilityDialog() {
    setAvailabilityDialogOpen(true);
  }

  function handleAvailabilityStartTimeChange(value) {
    setAvailabilityStartTime(value);

    if (!value) {
      setAvailabilityEndTime('');
      return;
    }

    setAvailabilityEndTime(getDefaultEndTimeFromStart(value));
  }

  function closeAvailabilityDialog() {
    setAvailabilityDialogOpen(false);
  }

  function toggleSortOrder() {
    setSortOrder((current) => (current === 'desc' ? 'asc' : 'desc'));
  }

  async function loadAmbientSchedule(ambienteId, dateKey) {
    const cacheKey = `${ambienteId}:${dateKey}`;
    if (scheduleCacheRef.current.has(cacheKey)) {
      return scheduleCacheRef.current.get(cacheKey);
    }

    const request = getHorarioSemanal(ambienteId, dateKey);

    scheduleCacheRef.current.set(cacheKey, request);

    try {
      return await request;
    } catch (requestError) {
      scheduleCacheRef.current.delete(cacheKey);
      throw requestError;
    }
  }

  async function applyAvailabilityFilter() {
    const dateKey = parseDateKey(availabilityDate);
    const startMinutes = parseTimeToMinutes(availabilityStartTime);
    const endMinutes = parseTimeToMinutes(availabilityEndTime);

    if (!dateKey) {
      setAvailabilityError('Selecciona una fecha valida.');
      return;
    }

    if (!isTimeRangeValid(startMinutes, endMinutes)) {
      setAvailabilityError('Selecciona una hora de inicio y fin validas.');
      return;
    }

    const requestId = availabilityRequestRef.current + 1;
    availabilityRequestRef.current = requestId;

    setAvailabilityLoading(true);
    setAvailabilityError('');

    try {
      const candidates = normalizedAmbientes;
      const results = await Promise.all(
        candidates.map(async (ambiente) => {
          const schedule = await loadAmbientSchedule(ambiente.id, dateKey);
          const dayBucket = getDayBucketForDate(schedule, dateKey);
          const occupied = dayBucket
            ? dayBucket.items.some((item) => {
                const itemStart = parseTimeToMinutes(item.hora_inicio);
                const itemEnd = parseTimeToMinutes(item.hora_fin);

                if (!isTimeRangeValid(itemStart, itemEnd)) {
                  return false;
                }

                return hasTimeOverlap(itemStart, itemEnd, startMinutes, endMinutes);
              })
            : false;

          return {
            ambienteId: ambiente.id,
            occupied
          };
        })
      );

      if (availabilityRequestRef.current !== requestId) {
        return;
      }

      setAvailabilityFilter({
        date: dateKey,
        startMinutes,
        endMinutes,
        freeIds: results.filter((item) => !item.occupied).map((item) => item.ambienteId)
      });
      setAvailabilityDialogOpen(false);
    } catch (requestError) {
      if (availabilityRequestRef.current === requestId) {
        setAvailabilityError(requestError.message || 'No se pudo revisar la disponibilidad.');
        setAvailabilityFilter(null);
      }
    } finally {
      if (availabilityRequestRef.current === requestId) {
        setAvailabilityLoading(false);
      }
    }
  }

  function clearAvailabilityFilter() {
    setAvailabilityFilter(null);
    setAvailabilityError('');
    setAvailabilityDate('');
    setAvailabilityStartTime('');
    setAvailabilityEndTime('');
  }

  function handleRowActionClick(event, ambienteId) {
    event.stopPropagation();
    setInlineScheduleAmbienteId(ambienteId);
    requestAnimationFrame(() => {
      scrollToInlineSchedule();
    });
  }

  const visibleAmbientes = useMemo(() => {
    if (!availabilityFilter) {
      return normalizedAmbientes;
    }

    const freeIdSet = new Set(availabilityFilter.freeIds);
    return normalizedAmbientes.filter((ambiente) => freeIdSet.has(ambiente.id));
  }, [availabilityFilter, normalizedAmbientes]);

  return (
    <div className="page-shell">
      <div className="ambient-backdrop ambient-backdrop-left" />
      <div className="ambient-backdrop ambient-backdrop-right" />

      <main className="app-frame">
        <section className="hero-card">
          <div>
            <span className="eyebrow">Gestion de Registro</span>
            <h1>Ambientes y eventos</h1>
            <p className="hero-copy">
              Selecciona ambientes, revisa disponibilidad por fecha y hora, registra eventos y navega al registro de materias.
            </p>
          </div>

          <div className="hero-actions-panel">
            <MetricCard className="hero-selection-summary" label="Ambientes seleccionados" value={selectedAmbienteIds.length} />

            <button type="button" className="action-btn action-exit" onClick={goHome}>
              <span>Salir</span>
              <small>Volver al inicio</small>
            </button>
          </div>
        </section>

        <section className="controls-card" id="lista-filtros-section">
          <MetricCard label="Capacidad total" value={capacitySummary.total} />

          <FilterDropdown
            label="Area"
            value={selectedArea}
            options={areaOptions}
            onChange={setSelectedArea}
          />

          <button type="button" className="control-group sort-toggle" onClick={toggleSortOrder}>
            <small>Orden</small>
            <strong>{sortOrder === 'desc' ? 'Mayor a menor capacidad' : 'Menor a mayor capacidad'}</strong>
            <span aria-hidden="true" className="sort-toggle-arrow">
              ⇅
            </span>
          </button>

          <FilterDropdown
            label="Tipo"
            value={selectedType}
            options={typeOptions}
            onChange={setSelectedType}
          />
          
          <button type="button" className="control-group calendar-filter-trigger" onClick={openAvailabilityDialog}>
            <small>Disponibilidad</small>
            <strong>{availabilityFilter ? 'Rango activo' : 'Seleccionar Fechas'}</strong>
            <span className="calendar-filter-icon" aria-hidden="true">
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
                <path d="M7 2v2H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2h-2V2h-2v2H9V2H7zm12 8H5v8h14v-8zM5 6h14V4h-2v2H7V4H5v2z" />
              </svg>
            </span>
          </button>
        </section>

        <section className="content-card">
          {loading && <div className="state-box">Cargando ambientes...</div>}

          {!loading && error && <div className="state-box error">{error}</div>}

          {!loading && !error && visibleAmbientes.length === 0 && availabilityFilter && (
            <div className="state-box">No hay ambientes libres en ese rango de fecha y hora.</div>
          )}

          {!loading && !error && visibleAmbientes.length === 0 && !availabilityFilter && (
            <div className="state-box">No hay ambientes con los filtros seleccionados.</div>
          )}

          {!loading && !error && visibleAmbientes.length > 0 && (
            <div className="ambient-table" role="table" aria-label="Lista de ambientes">
              <div className="ambient-table-head" role="row">
                <span>Nombre</span>
                <span>Area</span>
                <span>Tipo</span>
                <span>Capacidad</span>
              </div>

              <ul className="ambient-list ambient-list-scroll">
                {visibleAmbientes.map((ambiente) => (
                  <li
                    className={`ambient-row ${selectedAmbienteIds.includes(ambiente.id) ? 'selected' : ''}`}
                    key={ambiente.id}
                    role="row"
                    onClick={() => toggleAmbienteSelection(ambiente.id)}
                  >
                    <div className="ambient-row-grid">
                      <strong>{ambiente.nombre}</strong>
                      <span>{ambiente.area || 'Sin area definida'}</span>
                      <span className={`type-pill type-${normalizeText(ambiente.tipo) || 'unknown'}`}>
                        {ambiente.tipo || 'sin tipo'}
                      </span>
                      <div className="ambient-capacity-cell">
                        <strong>{getCapacity(ambiente.capacidad)}</strong>
                        <button
                          type="button"
                          className="ambient-mini-action"
                          onClick={(event) => handleRowActionClick(event, ambiente.id)}
                        >
                          Horario
                        </button>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </section>

        <section className="selection-actions">
          <button
            type="button"
            className="action-btn action-clear"
            onClick={clearSelectedAmbientes}
            disabled={!selectedAmbienteIds.length}
          >
            Limpiar seleccion
          </button>

          <button type="button" className="action-btn action-events" onClick={goToEventosLista}>
            <span>Todos los eventos</span>
            <small>Ordenados por fecha</small>
          </button>

          <div className="selection-spacer" aria-hidden="true" />

          <MetricCard className="selection-counter action-card" label="Ambientes seleccionados" value={selectedAmbienteIds.length} />

          <button
            type="button"
            className="action-btn action-register"
            onClick={goToRegistrarEvento}
          >
            <span>Registrar evento</span>
            <small>Capacidad seleccionada: {selectedCapacityTotal}</small>
          </button>
        </section>

        {inlineScheduleAmbienteId && (
          <section className="content-card inline-schedule-card" id="inline-schedule-section">
            <div className="inline-schedule-head">
              <div>
                <span className="eyebrow">Horario integrado</span>
                <h2>Horario semanal del ambiente seleccionado</h2>
              </div>

              <div className="inline-schedule-actions">
                <button
                  type="button"
                  className="action-btn action-events"
                  onClick={() => goToHorarioSemanal(inlineScheduleAmbienteId)}
                >
                  <span>Abrir horario completo</span>
                  <small>Vista dedicada</small>
                </button>

                <button type="button" className="action-btn action-up" onClick={scrollToListAndFilters}>
                  <span>Subir</span>
                  <small>Lista y filtros</small>
                </button>
              </div>
            </div>

            <InlineWeekSummary ambienteId={inlineScheduleAmbienteId} />

            <div className="inline-assets-summary">
              <h3>Activos que contiene</h3>

              {inlineActivosLoading && <p className="inline-week-empty">Cargando activos...</p>}

              {!inlineActivosLoading && inlineActivosError && (
                <p className="inline-week-empty inline-assets-error">{inlineActivosError}</p>
              )}

              {!inlineActivosLoading && !inlineActivosError && !inlineActivos.length && (
                <p className="inline-week-empty">Sin activos registrados.</p>
              )}

              {!inlineActivosLoading && !inlineActivosError && inlineActivos.length > 0 && (
                <ul className="inline-assets-list">
                  {inlineActivos.map((activo) => (
                    <li key={activo.id}>
                      <strong>{activo.tipo || 'Sin tipo'}</strong>
                      <span>{activo.nombre || 'Sin nombre'}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        )}

        <ModalShell
          open={availabilityDialogOpen}
          titleId="availability-modal-title"
          eyebrow="Disponibilidad"
          title="Calendario y rango horario"
          copy="Selecciona una fecha y un horario para ocultar los ambientes ocupados en ese rango."
          onClose={closeAvailabilityDialog}
        >
          <div className="availability-form availability-modal-form">
            <label>
              Fecha
              <input
                type="date"
                value={availabilityDate}
                onChange={(event) => setAvailabilityDate(event.target.value)}
              />
            </label>

            <label>
              Hora inicio
              <input
                type="time"
                value={availabilityStartTime}
                onChange={(event) => handleAvailabilityStartTimeChange(event.target.value)}
              />
            </label>

            <label>
              Hora fin
              <input
                type="time"
                value={availabilityEndTime}
                onChange={(event) => setAvailabilityEndTime(event.target.value)}
              />
            </label>

            {availabilityError && <div className="state-box error availability-feedback">{availabilityError}</div>}

            {availabilityLoading && <div className="state-box availability-feedback">Revisando disponibilidad...</div>}

            {availabilityFilter && !availabilityLoading && !availabilityError && (
              <div className="availability-summary">
                <strong>
                  {visibleAmbientes.length} libres / {normalizedAmbientes.length} evaluados
                </strong>
                <span>
                  {availabilityFilter.date} de {String(Math.floor(availabilityFilter.startMinutes / 60)).padStart(2, '0')}:{' '}
                  {String(availabilityFilter.startMinutes % 60).padStart(2, '0')} a{' '}
                  {String(Math.floor(availabilityFilter.endMinutes / 60)).padStart(2, '0')}:
                  {String(availabilityFilter.endMinutes % 60).padStart(2, '0')}
                </span>
              </div>
            )}

            <div className="availability-actions">
              <button type="button" className="action-btn action-register" onClick={applyAvailabilityFilter}>
                <span>Ver disponibles</span>
                <small>Oculta los ocupados</small>
              </button>

              <button type="button" className="action-btn action-clear" onClick={clearAvailabilityFilter}>
                <span>Limpiar filtro</span>
                <small>Volver a la lista completa</small>
              </button>
            </div>
          </div>
        </ModalShell>
      </main>
    </div>
  );
}

export default EventManagementPage;
