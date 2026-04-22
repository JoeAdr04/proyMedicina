import { useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { getHorarioSemanal } from './services/ambientesService';
import {
  parseEnvironmentId,
  formatHour,
  getReferenceDateByOffset,
  parseTimeToMinutes
} from './utils/dateTime';

const DAY_START_MINUTES = 7 * 60;
const DAY_END_MINUTES = 22 * 60;
const BASE_PIXELS_PER_MINUTE = 1.1;
const MIN_EVENT_HEIGHT = 20;
const ZOOM_OPTIONS = {
  compacto: 0.85,
  normal: 1,
  amplio: 1.25
};
const MAX_LEFT_WEEKS = 3;

const WEEKDAY_ORDER = [
  { key: 'lunes', label: 'Lunes' },
  { key: 'martes', label: 'Martes' },
  { key: 'miercoles', label: 'Miercoles' },
  { key: 'jueves', label: 'Jueves' },
  { key: 'viernes', label: 'Viernes' },
  { key: 'sabado', label: 'Sabado' }
];

function normalizeScheduleItem(item) {
  const start = parseTimeToMinutes(item.hora_inicio);
  const end = parseTimeToMinutes(item.hora_fin);

  if (start === null || end === null || end <= start) {
    return null;
  }

  const clampedStart = Math.max(start, DAY_START_MINUTES);
  const clampedEnd = Math.min(end, DAY_END_MINUTES);

  if (clampedEnd <= clampedStart) {
    return null;
  }

  return {
    ...item,
    startMinutes: clampedStart,
    endMinutes: clampedEnd,
    durationMinutes: clampedEnd - clampedStart
  };
}

function assignLanes(events) {
  if (!events.length) {
    return [];
  }

  const sorted = [...events].sort((left, right) => {
    if (left.startMinutes !== right.startMinutes) {
      return left.startMinutes - right.startMinutes;
    }

    return left.endMinutes - right.endMinutes;
  });

  const lanesEndMinutes = [];
  const withLane = sorted.map((event) => {
    let laneIndex = lanesEndMinutes.findIndex((endMinute) => event.startMinutes >= endMinute);

    if (laneIndex === -1) {
      laneIndex = lanesEndMinutes.length;
      lanesEndMinutes.push(event.endMinutes);
    } else {
      lanesEndMinutes[laneIndex] = event.endMinutes;
    }

    return { ...event, lane: laneIndex };
  });

  let clusterStart = 0;
  let clusterEnd = withLane[0].endMinutes;

  for (let index = 1; index <= withLane.length; index += 1) {
    const current = withLane[index];
    const inSameCluster = current && current.startMinutes < clusterEnd;

    if (inSameCluster) {
      clusterEnd = Math.max(clusterEnd, current.endMinutes);
      continue;
    }

    const cluster = withLane.slice(clusterStart, index);
    const laneCount = Math.max(...cluster.map((item) => item.lane)) + 1;
    cluster.forEach((item) => {
      item.clusterLaneCount = laneCount;
    });

    clusterStart = index;
    if (current) {
      clusterEnd = current.endMinutes;
    }
  }

  return withLane;
}

function formatTimeRange(startMinutes, endMinutes) {
  const startHour = Math.floor(startMinutes / 60);
  const startMinute = startMinutes % 60;
  const endHour = Math.floor(endMinutes / 60);
  const endMinute = endMinutes % 60;

  return `${formatHour(startHour, startMinute)} - ${formatHour(endHour, endMinute)}`;
}

function WeeklySchedulePage() {
  const navigate = useNavigate();
  const location = useLocation();
  const ambienteId = useMemo(() => parseEnvironmentId(location.search), [location.search]);
  const [schedule, setSchedule] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [zoomPreset, setZoomPreset] = useState('normal');
  const [weekOffset, setWeekOffset] = useState(0);

  const referenceDate = useMemo(() => getReferenceDateByOffset(weekOffset), [weekOffset]);

  useEffect(() => {
    let active = true;

    async function loadSchedule() {
      if (!ambienteId) {
        setError('Debes seleccionar un ambiente valido para ver su horario semanal.');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError('');

        const payload = await getHorarioSemanal(ambienteId, referenceDate);

        if (active) {
          setSchedule(payload);
        }
      } catch (requestError) {
        if (active) {
          setError(requestError.message || 'No se pudo cargar el horario semanal.');
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    loadSchedule();

    return () => {
      active = false;
    };
  }, [ambienteId, referenceDate]);

  const pixelsPerMinute = BASE_PIXELS_PER_MINUTE * (ZOOM_OPTIONS[zoomPreset] || 1);
  const totalTimelineMinutes = DAY_END_MINUTES - DAY_START_MINUTES;
  const timelineHeight = totalTimelineMinutes * pixelsPerMinute;

  const hourTicks = useMemo(() => {
    const tickCount = DAY_END_MINUTES / 60 - DAY_START_MINUTES / 60 + 1;
    return Array.from({ length: tickCount }, (_value, index) => {
      const hour = DAY_START_MINUTES / 60 + index;
      return {
        hour,
        label: formatHour(hour),
        top: (index * 60) * pixelsPerMinute
      };
    });
  }, [pixelsPerMinute]);

  const dayColumns = useMemo(() => {
    if (!schedule?.dias) {
      return [];
    }

    return WEEKDAY_ORDER.map((day) => {
      const sourceDay = schedule.dias.find((item) => item.key === day.key);
      const normalized = (sourceDay?.items || []).map(normalizeScheduleItem).filter(Boolean);
      const withLanes = assignLanes(normalized);

      return {
        key: day.key,
        label: day.label,
        fecha: sourceDay?.fecha || '',
        events: withLanes
      };
    });
  }, [schedule]);

  function goBack() {
    navigate('/gestion-eventos');
  }

  return (
    <div className="page-shell">
      <main className="app-frame schedule-page">
        <section className="hero-card schedule-hero">
          <div>
            <span className="eyebrow">Horario semanal</span>
            <h1>{schedule?.ambiente?.nombre || 'Ambiente'}</h1>
            <p className="hero-copy">
              Vista semanal de lunes a sabado entre las 07:00 y las 22:00. Aqui se muestran materias y eventos del ambiente seleccionado.
            </p>
          </div>

          <div className="hero-stats">
            <div>
              <strong>{schedule?.rango?.inicio || '--'}</strong>
              <span>inicio de semana</span>
            </div>
            <div>
              <strong>{schedule?.rango?.fin || '--'}</strong>
              <span>fin de semana</span>
            </div>
            <div>
              <strong>{schedule?.horario?.inicio || '07:00'}</strong>
              <span>hora inicial</span>
            </div>
          </div>
        </section>

        <section className="schedule-toolbar">
          <button type="button" className="action-btn action-clear" onClick={goBack}>
            Volver al listado
          </button>

          <div className="week-controls" role="group" aria-label="Navegacion por semanas">
            <button
              type="button"
              className="week-btn"
              onClick={() => setWeekOffset((current) => Math.max(current - 1, -MAX_LEFT_WEEKS))}
              disabled={weekOffset <= -MAX_LEFT_WEEKS}
            >
              Semana anterior
            </button>
            <span className="week-label">
              {weekOffset === 0 ? 'Semana actual' : `Hace ${Math.abs(weekOffset)} semana(s)`}
            </span>
            <button
              type="button"
              className="week-btn"
              onClick={() => setWeekOffset((current) => Math.min(current + 1, 0))}
              disabled={weekOffset >= 0}
            >
              Semana siguiente
            </button>
          </div>

          <div className="zoom-controls" role="group" aria-label="Zoom del horario semanal">
            {Object.keys(ZOOM_OPTIONS).map((optionKey) => (
              <button
                key={optionKey}
                type="button"
                className={`zoom-btn ${zoomPreset === optionKey ? 'active' : ''}`}
                onClick={() => setZoomPreset(optionKey)}
              >
                {optionKey}
              </button>
            ))}
          </div>

          <div className="schedule-legend">
            <span className="schedule-legend-item schedule-legend-materia">Materia</span>
            <span className="schedule-legend-item schedule-legend-evento">Evento</span>
          </div>
        </section>

        <section className="content-card schedule-card">
          {loading && <div className="state-box">Cargando horario semanal...</div>}

          {!loading && error && <div className="state-box error">{error}</div>}

          {!loading && !error && schedule && (
            <div className="schedule-board-wrapper">
              <div className="schedule-board" role="table" aria-label="Horario semanal">
                <div className="schedule-board-head" role="row">
                  <div className="schedule-hours-head">Hora</div>
                  <div className="schedule-days-head-grid">
                    {dayColumns.map((day) => (
                      <div key={day.key} className="schedule-day-head-cell">
                        <strong>{day.label}</strong>
                        <small>{day.fecha}</small>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="schedule-board-body">
                  <div className="schedule-hours-column" style={{ height: `${timelineHeight}px` }}>
                    {hourTicks.map((tick) => (
                      <div key={tick.label} className="schedule-hour-label" style={{ top: `${tick.top}px` }}>
                        {tick.label}
                      </div>
                    ))}
                  </div>

                  <div className="schedule-days-grid">
                    {dayColumns.map((day) => (
                      <div key={day.key} className="schedule-day-column">
                        <div className="schedule-day-track" style={{ height: `${timelineHeight}px` }}>
                          {hourTicks.map((tick) => (
                            <span key={`${day.key}-${tick.label}`} className="schedule-grid-line" style={{ top: `${tick.top}px` }} />
                          ))}

                          {day.events.map((item) => {
                            const top = (item.startMinutes - DAY_START_MINUTES) * pixelsPerMinute;
                            const baseHeight = item.durationMinutes * pixelsPerMinute;
                            const widthPercent = 100 / item.clusterLaneCount;

                            return (
                              <article
                                key={`${item.origen}-${item.id}-${day.key}-${item.startMinutes}`}
                                className={`schedule-event-item schedule-event-${item.tipo}`}
                                style={{
                                  top: `${top}px`,
                                  height: `${Math.max(baseHeight, MIN_EVENT_HEIGHT)}px`,
                                  width: `calc(${widthPercent}% - 6px)`,
                                  left: `calc(${item.lane * widthPercent}% + 3px)`
                                }}
                              >
                                <strong>{item.nombre}</strong>
                                <span>{item.docente || 'Sin docente'}</span>
                                <small>{formatTimeRange(item.startMinutes, item.endMinutes)}</small>
                              </article>
                            );
                          })}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}

export default WeeklySchedulePage;