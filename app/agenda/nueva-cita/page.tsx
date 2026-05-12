'use client'
// TODO: aplicar diseño
import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import NavBar from '@/components/NavBar'
import { Suspense } from 'react'

interface Paciente { id: string; nombre: string; apellido: string }
interface Dentista { id: string; nombre: string; rol: string }

function NuevaCitaForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pacienteIdParam = searchParams.get('pacienteId') || ''

  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [dentistas, setDentistas] = useState<Dentista[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    pacienteId: pacienteIdParam,
    dentistaId: '',
    fecha: new Date().toISOString().split('T')[0],
    hora_inicio: '09:00',
    hora_fin: '09:30',
    motivo: '',
    notas: '',
    estado: 'PROGRAMADA',
  })

  const [recurrencia, setRecurrencia] = useState({
    activa: false,
    tipo: 'semanal',
    cantidad: 1,
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/pacientes?limit=100').then(r => r.json()),
      fetch('/api/usuarios').then(r => r.json()),
    ]).then(([pac, usr]) => {
      setPacientes(pac.pacientes || [])
      setDentistas((Array.isArray(usr) ? usr : []).filter((u: Dentista) => u.rol === 'DENTIST'))
    })
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const payload: Record<string, unknown> = { ...form }
    if (recurrencia.activa && recurrencia.cantidad > 0) {
      payload.recurrencia = { tipo: recurrencia.tipo, cantidad: recurrencia.cantidad }
    }
    const res = await fetch('/api/citas', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    setLoading(false)
    if (res.ok) {
      router.push('/agenda')
    } else {
      setError('Error al crear la cita')
    }
  }

  return (
    <div>
      <NavBar />
      <main>
        <h1>Nueva Cita</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="pacienteId">Paciente *</label>
            <select id="pacienteId" name="pacienteId" value={form.pacienteId} onChange={handleChange} required>
              <option value="">Seleccionar paciente...</option>
              {pacientes.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="dentistaId">Dentista *</label>
            <select id="dentistaId" name="dentistaId" value={form.dentistaId} onChange={handleChange} required>
              <option value="">Seleccionar dentista...</option>
              {dentistas.map(d => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="fecha">Fecha *</label>
            <input id="fecha" name="fecha" type="date" value={form.fecha} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="hora_inicio">Hora inicio *</label>
            <input id="hora_inicio" name="hora_inicio" type="time" value={form.hora_inicio} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="hora_fin">Hora fin *</label>
            <input id="hora_fin" name="hora_fin" type="time" value={form.hora_fin} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="motivo">Motivo</label>
            <input id="motivo" name="motivo" value={form.motivo} onChange={handleChange} />
          </div>

          <div>
            <label htmlFor="estado">Estado</label>
            <select id="estado" name="estado" value={form.estado} onChange={handleChange}>
              <option value="PROGRAMADA">PROGRAMADA</option>
              <option value="CONFIRMADA">CONFIRMADA</option>
            </select>
          </div>

          <div>
            <label htmlFor="notas">Notas</label>
            <textarea id="notas" name="notas" value={form.notas} onChange={handleChange} rows={3} />
          </div>

          <fieldset>
            <legend>Repetir cita</legend>
            <div>
              <label>
                <input
                  type="checkbox"
                  checked={recurrencia.activa}
                  onChange={e => setRecurrencia(p => ({ ...p, activa: e.target.checked }))}
                />
                {' '}Crear citas recurrentes
              </label>
            </div>
            {recurrencia.activa && (
              <>
                <div>
                  <label htmlFor="rec-tipo">Frecuencia</label>
                  <select
                    id="rec-tipo"
                    value={recurrencia.tipo}
                    onChange={e => setRecurrencia(p => ({ ...p, tipo: e.target.value }))}
                  >
                    <option value="semanal">Semanal</option>
                    <option value="quincenal">Quincenal</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="rec-cantidad">Repeticiones adicionales</label>
                  <input
                    id="rec-cantidad"
                    type="number"
                    min="1"
                    max="52"
                    value={recurrencia.cantidad}
                    onChange={e => setRecurrencia(p => ({ ...p, cantidad: parseInt(e.target.value) || 1 }))}
                  />
                  <small> (se crearán {recurrencia.cantidad + 1} citas en total)</small>
                </div>
              </>
            )}
          </fieldset>

          {error && <p role="alert">{error}</p>}

          <div>
            <button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Agendar cita'}</button>
            <button type="button" onClick={() => router.back()}>Cancelar</button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default function NuevaCitaPage() {
  return (
    <Suspense fallback={<p>Cargando...</p>}>
      <NuevaCitaForm />
    </Suspense>
  )
}
