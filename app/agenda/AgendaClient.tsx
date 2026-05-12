'use client'
// TODO: aplicar diseño
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Cita {
  id: string
  fecha: string
  hora_inicio: string
  hora_fin: string
  estado: string
  motivo: string | null
  notas: string | null
  paciente: { id: string; nombre: string; apellido: string; telefono: string }
  dentista: { id: string; nombre: string }
}

interface Dentista {
  id: string
  nombre: string
}

interface Bloqueo {
  id: string
  fecha: string
  hora_inicio: string
  hora_fin: string
  motivo: string | null
  dentista: { id: string; nombre: string } | null
}

const ESTADOS_CITA = ['PROGRAMADA', 'CONFIRMADA', 'CANCELADA', 'NO_ASISTIO', 'COMPLETADA']

export default function AgendaClient({ rol }: { rol: string }) {
  const [citas, setCitas] = useState<Cita[]>([])
  const [dentistas, setDentistas] = useState<Dentista[]>([])
  const [fechaSeleccionada, setFechaSeleccionada] = useState(() => new Date().toISOString().split('T')[0])
  const [vistaMode, setVistaMode] = useState<'dia' | 'semana'>('dia')
  const [filtroDestinaId, setFiltroDentistaId] = useState('')
  const [loading, setLoading] = useState(true)
  const [editandoCita, setEditandoCita] = useState<string | null>(null)
  const [nuevoEstado, setNuevoEstado] = useState('')
  const [bloqueos, setBloqueos] = useState<Bloqueo[]>([])
  const [mostrarBloqueos, setMostrarBloqueos] = useState(false)
  const [formBloqueo, setFormBloqueo] = useState({ fecha: '', hora_inicio: '09:00', hora_fin: '10:00', dentistaId: '', motivo: '' })
  const [nuevoBloqueo, setNuevoBloqueo] = useState(false)
  const [savingBloqueo, setSavingBloqueo] = useState(false)

  useEffect(() => {
    if (rol === 'ADMIN' || rol === 'RECEPTIONIST') {
      fetch('/api/usuarios?rol=DENTIST')
        .then(r => r.json())
        .then(data => setDentistas(Array.isArray(data) ? data.filter((u: Record<string, unknown>) => (u as Record<string, unknown>).rol === 'DENTIST') : []))
        .catch(() => setDentistas([]))
    }
  }, [rol])

  const buildParams = useCallback(() => {
    const params = new URLSearchParams()
    if (vistaMode === 'dia') {
      params.set('fecha', fechaSeleccionada)
    } else {
      const d = new Date(fechaSeleccionada)
      const day = d.getDay()
      const lunes = new Date(d)
      lunes.setDate(d.getDate() - (day === 0 ? 6 : day - 1))
      const domingo = new Date(lunes)
      domingo.setDate(lunes.getDate() + 6)
      params.set('desde', lunes.toISOString().split('T')[0])
      params.set('hasta', domingo.toISOString().split('T')[0])
    }
    if (filtroDestinaId) params.set('dentistaId', filtroDestinaId)
    return params
  }, [fechaSeleccionada, vistaMode, filtroDestinaId])

  const fetchCitas = useCallback(() => {
    setLoading(true)
    const params = buildParams()
    fetch(`/api/citas?${params}`)
      .then(r => r.json())
      .then(data => { setCitas(Array.isArray(data) ? data : []); setLoading(false) })
  }, [buildParams])

  const fetchBloqueos = useCallback(() => {
    const params = buildParams()
    fetch(`/api/bloqueos?${params}`)
      .then(r => r.json())
      .then(data => setBloqueos(Array.isArray(data) ? data : []))
      .catch(() => setBloqueos([]))
  }, [buildParams])

  useEffect(() => { fetchCitas() }, [fetchCitas])
  useEffect(() => { if (mostrarBloqueos) fetchBloqueos() }, [fetchBloqueos, mostrarBloqueos])

  async function handleCrearBloqueo(e: React.FormEvent) {
    e.preventDefault()
    setSavingBloqueo(true)
    const res = await fetch('/api/bloqueos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...formBloqueo,
        dentistaId: formBloqueo.dentistaId || null,
      }),
    })
    setSavingBloqueo(false)
    if (res.ok) {
      setNuevoBloqueo(false)
      setFormBloqueo({ fecha: fechaSeleccionada, hora_inicio: '09:00', hora_fin: '10:00', dentistaId: '', motivo: '' })
      fetchBloqueos()
    }
  }

  async function handleEliminarBloqueo(id: string) {
    await fetch(`/api/bloqueos/${id}`, { method: 'DELETE' })
    setBloqueos(prev => prev.filter(b => b.id !== id))
  }

  async function handleCambiarEstado(citaId: string, estado: string) {
    await fetch(`/api/citas/${citaId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    })
    setEditandoCita(null)
    fetchCitas()
  }

  function navegarDia(offset: number) {
    const d = new Date(fechaSeleccionada)
    d.setDate(d.getDate() + offset)
    setFechaSeleccionada(d.toISOString().split('T')[0])
  }

  const citasPorFecha = citas.reduce<Record<string, Cita[]>>((acc, c) => {
    const key = c.fecha.split('T')[0]
    if (!acc[key]) acc[key] = []
    acc[key].push(c)
    return acc
  }, {})

  return (
    <section>
      <div>
        <Link href="/agenda/nueva-cita"><button>+ Nueva cita</button></Link>
        {(rol === 'ADMIN' || rol === 'RECEPTIONIST') && (
          <button onClick={() => { setMostrarBloqueos(p => !p); if (!mostrarBloqueos) fetchBloqueos() }}>
            {mostrarBloqueos ? 'Ocultar bloqueos' : 'Ver bloqueos de horario'}
          </button>
        )}
      </div>

      <div>
        <button onClick={() => setVistaMode('dia')} aria-pressed={vistaMode === 'dia'}>Vista día</button>
        <button onClick={() => setVistaMode('semana')} aria-pressed={vistaMode === 'semana'}>Vista semana</button>
      </div>

      <div>
        <button onClick={() => navegarDia(-1)}>← Anterior</button>
        <input
          type="date"
          value={fechaSeleccionada}
          onChange={e => setFechaSeleccionada(e.target.value)}
        />
        <button onClick={() => navegarDia(1)}>Siguiente →</button>
        <button onClick={() => setFechaSeleccionada(new Date().toISOString().split('T')[0])}>Hoy</button>
      </div>

      {(rol === 'ADMIN' || rol === 'RECEPTIONIST') && dentistas.length > 0 && (
        <div>
          <label htmlFor="filtro-dentista">Filtrar por dentista:</label>
          <select id="filtro-dentista" value={filtroDestinaId} onChange={e => setFiltroDentistaId(e.target.value)}>
            <option value="">Todos</option>
            {dentistas.map(d => (
              <option key={d.id} value={d.id}>{d.nombre}</option>
            ))}
          </select>
        </div>
      )}

      {mostrarBloqueos && (rol === 'ADMIN' || rol === 'RECEPTIONIST') && (
        <section>
          <h2>Bloqueos de horario</h2>
          {!nuevoBloqueo && (
            <button onClick={() => { setNuevoBloqueo(true); setFormBloqueo(p => ({ ...p, fecha: fechaSeleccionada })) }}>
              + Agregar bloqueo
            </button>
          )}
          {nuevoBloqueo && (
            <form onSubmit={handleCrearBloqueo}>
              <h3>Nuevo bloqueo</h3>
              <div>
                <label htmlFor="bl-fecha">Fecha *</label>
                <input id="bl-fecha" type="date" required value={formBloqueo.fecha}
                  onChange={e => setFormBloqueo(p => ({ ...p, fecha: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="bl-inicio">Hora inicio *</label>
                <input id="bl-inicio" type="time" required value={formBloqueo.hora_inicio}
                  onChange={e => setFormBloqueo(p => ({ ...p, hora_inicio: e.target.value }))} />
              </div>
              <div>
                <label htmlFor="bl-fin">Hora fin *</label>
                <input id="bl-fin" type="time" required value={formBloqueo.hora_fin}
                  onChange={e => setFormBloqueo(p => ({ ...p, hora_fin: e.target.value }))} />
              </div>
              {dentistas.length > 0 && (
                <div>
                  <label htmlFor="bl-dentista">Dentista (opcional)</label>
                  <select id="bl-dentista" value={formBloqueo.dentistaId}
                    onChange={e => setFormBloqueo(p => ({ ...p, dentistaId: e.target.value }))}>
                    <option value="">Todos</option>
                    {dentistas.map(d => <option key={d.id} value={d.id}>{d.nombre}</option>)}
                  </select>
                </div>
              )}
              <div>
                <label htmlFor="bl-motivo">Motivo</label>
                <input id="bl-motivo" value={formBloqueo.motivo}
                  onChange={e => setFormBloqueo(p => ({ ...p, motivo: e.target.value }))} />
              </div>
              <button type="submit" disabled={savingBloqueo}>{savingBloqueo ? 'Guardando...' : 'Crear bloqueo'}</button>
              <button type="button" onClick={() => setNuevoBloqueo(false)}>Cancelar</button>
            </form>
          )}
          {bloqueos.length === 0 ? (
            <p>No hay bloqueos para este período</p>
          ) : (
            <table>
              <thead>
                <tr><th>Fecha</th><th>Hora</th><th>Dentista</th><th>Motivo</th><th>Acciones</th></tr>
              </thead>
              <tbody>
                {bloqueos.map(b => (
                  <tr key={b.id}>
                    <td>{new Date(b.fecha + 'T00:00:00').toLocaleDateString('es-MX')}</td>
                    <td>{b.hora_inicio} - {b.hora_fin}</td>
                    <td>{b.dentista?.nombre || 'Todos'}</td>
                    <td>{b.motivo || '—'}</td>
                    <td>
                      <button onClick={() => handleEliminarBloqueo(b.id)}>Eliminar</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {loading ? <p>Cargando citas...</p> : (
        Object.keys(citasPorFecha).length === 0 ? (
          <p>No hay citas para este período</p>
        ) : (
          Object.entries(citasPorFecha)
            .sort(([a], [b]) => a.localeCompare(b))
            .map(([fecha, citasDelDia]) => (
              <section key={fecha}>
                <h2>{new Date(fecha + 'T00:00:00').toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</h2>
                <table>
                  <thead>
                    <tr>
                      <th>Hora</th>
                      <th>Paciente</th>
                      <th>Dentista</th>
                      <th>Motivo</th>
                      <th>Estado</th>
                      <th>Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {citasDelDia.map(c => (
                      <tr key={c.id}>
                        <td>{c.hora_inicio} - {c.hora_fin}</td>
                        <td>
                          <Link href={`/pacientes/${c.paciente.id}`}>
                            {c.paciente.nombre} {c.paciente.apellido}
                          </Link>
                        </td>
                        <td>{c.dentista.nombre}</td>
                        <td>{c.motivo || '—'}</td>
                        <td>
                          {editandoCita === c.id ? (
                            <span>
                              <select
                                value={nuevoEstado || c.estado}
                                onChange={e => setNuevoEstado(e.target.value)}
                              >
                                {ESTADOS_CITA.map(e => <option key={e} value={e}>{e}</option>)}
                              </select>
                              <button onClick={() => handleCambiarEstado(c.id, nuevoEstado || c.estado)}>OK</button>
                              <button onClick={() => setEditandoCita(null)}>X</button>
                            </span>
                          ) : (
                            <span>
                              {c.estado}
                              {rol !== 'RECEPTIONIST' && (
                                <button onClick={() => { setEditandoCita(c.id); setNuevoEstado(c.estado) }}>
                                  Cambiar
                                </button>
                              )}
                            </span>
                          )}
                        </td>
                        <td>
                          <Link href={`/pacientes/${c.paciente.id}`}>Ver paciente</Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </section>
            ))
        )
      )}
    </section>
  )
}
