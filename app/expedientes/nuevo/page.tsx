'use client'
// TODO: aplicar diseño
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import NavBar from '@/components/NavBar'

interface Paciente { id: string; nombre: string; apellido: string }
interface Tratamiento { id: string; nombre: string; precio_base: number }

function NuevoExpedienteForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pacienteIdParam = searchParams.get('pacienteId') || ''

  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [tratamientos, setTratamientos] = useState<Tratamiento[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const [form, setForm] = useState({
    pacienteId: pacienteIdParam,
    diagnostico: '',
    tratamientoId: '',
    notas_clinicas: '',
    costo: '',
    estatus: 'PENDIENTE',
  })

  useEffect(() => {
    Promise.all([
      fetch('/api/pacientes?limit=100').then(r => r.json()),
      fetch('/api/tratamientos').then(r => r.json()),
    ]).then(([pac, trat]) => {
      setPacientes(pac.pacientes || [])
      setTratamientos(Array.isArray(trat) ? trat : [])
    })
  }, [])

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
    const { name, value } = e.target
    setForm(prev => {
      const next = { ...prev, [name]: value }
      if (name === 'tratamientoId') {
        const t = tratamientos.find(t => t.id === value)
        if (t) next.costo = String(t.precio_base)
      }
      return next
    })
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    const res = await fetch('/api/expedientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, costo: parseFloat(form.costo) || 0 }),
    })
    setLoading(false)
    if (res.ok) {
      const exp = await res.json()
      router.push(`/expedientes/${exp.id}`)
    } else {
      setError('Error al crear el expediente')
    }
  }

  return (
    <div>
      <NavBar />
      <main>
        <h1>Nuevo Expediente Clínico</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="pacienteId">Paciente *</label>
            <select id="pacienteId" name="pacienteId" value={form.pacienteId} onChange={handleChange} required>
              <option value="">Seleccionar...</option>
              {pacientes.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="diagnostico">Diagnóstico *</label>
            <textarea id="diagnostico" name="diagnostico" value={form.diagnostico} onChange={handleChange} required rows={3} />
          </div>

          <div>
            <label htmlFor="tratamientoId">Tratamiento</label>
            <select id="tratamientoId" name="tratamientoId" value={form.tratamientoId} onChange={handleChange}>
              <option value="">Sin tratamiento específico</option>
              {tratamientos.map(t => (
                <option key={t.id} value={t.id}>{t.nombre} — ${t.precio_base}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="costo">Costo ($) *</label>
            <input id="costo" name="costo" type="number" min="0" step="0.01" value={form.costo} onChange={handleChange} required />
          </div>

          <div>
            <label htmlFor="notas_clinicas">Notas clínicas</label>
            <textarea id="notas_clinicas" name="notas_clinicas" value={form.notas_clinicas} onChange={handleChange} rows={4} />
          </div>

          <div>
            <label htmlFor="estatus">Estatus</label>
            <select id="estatus" name="estatus" value={form.estatus} onChange={handleChange}>
              <option value="PENDIENTE">PENDIENTE</option>
              <option value="EN_PROCESO">EN_PROCESO</option>
              <option value="COMPLETADO">COMPLETADO</option>
            </select>
          </div>

          {error && <p role="alert">{error}</p>}

          <div>
            <button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Crear expediente'}</button>
            <button type="button" onClick={() => router.back()}>Cancelar</button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default function NuevoExpedientePage() {
  return (
    <Suspense fallback={<p>Cargando...</p>}>
      <NuevoExpedienteForm />
    </Suspense>
  )
}
