'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Entrada {
  id: string
  fecha_solicitud: string
  motivo: string | null
  estado: string
  notas: string | null
  paciente: { id: string; nombre: string; apellido: string; telefono: string }
  dentista: { id: string; nombre: string } | null
}

interface Paciente { id: string; nombre: string; apellido: string }
interface Dentista { id: string; nombre: string; rol: string }

const ESTADOS = ['ESPERANDO', 'CONTACTADO', 'AGENDADO', 'CANCELADO']

export default function ListaEsperaClient({ rol }: { rol: string }) {
  const [lista, setLista] = useState<Entrada[]>([])
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [dentistas, setDentistas] = useState<Dentista[]>([])
  const [loading, setLoading] = useState(true)
  const [mostrando, setMostrando] = useState<'activos' | 'todos'>('activos')

  const [form, setForm] = useState({ pacienteId: '', dentistaId: '', motivo: '', notas: '' })
  const [showForm, setShowForm] = useState(false)
  const [saving, setSaving] = useState(false)

  function fetchLista() {
    fetch('/api/lista-espera')
      .then(r => r.json())
      .then(d => { setLista(Array.isArray(d) ? d : []); setLoading(false) })
  }

  useEffect(() => {
    fetchLista()
    fetch('/api/pacientes?limit=200').then(r => r.json()).then(d => setPacientes(d.pacientes || []))
    fetch('/api/usuarios').then(r => r.json()).then(d =>
      setDentistas((Array.isArray(d) ? d : []).filter((u: Dentista) => u.rol === 'DENTIST'))
    )
  }, [])

  async function handleAgregar(e: React.FormEvent) {
    e.preventDefault()
    setSaving(true)
    await fetch('/api/lista-espera', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, dentistaId: form.dentistaId || null }),
    })
    setSaving(false)
    setShowForm(false)
    setForm({ pacienteId: '', dentistaId: '', motivo: '', notas: '' })
    fetchLista()
  }

  async function handleCambiarEstado(id: string, estado: string) {
    await fetch(`/api/lista-espera/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado }),
    })
    fetchLista()
  }

  async function handleEliminar(id: string) {
    await fetch(`/api/lista-espera/${id}`, { method: 'DELETE' })
    fetchLista()
  }

  const listaFiltrada = mostrando === 'activos'
    ? lista.filter(e => e.estado === 'ESPERANDO' || e.estado === 'CONTACTADO')
    : lista

  if (loading) return <p>Cargando...</p>

  return (
    <section>
      <div>
        <button onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancelar' : '+ Agregar a lista de espera'}
        </button>
        <button onClick={() => setMostrando('activos')} aria-pressed={mostrando === 'activos'}>
          Activos ({lista.filter(e => e.estado === 'ESPERANDO' || e.estado === 'CONTACTADO').length})
        </button>
        <button onClick={() => setMostrando('todos')} aria-pressed={mostrando === 'todos'}>
          Todos ({lista.length})
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleAgregar}>
          <h2>Agregar a lista de espera</h2>
          <div>
            <label htmlFor="we-paciente">Paciente *</label>
            <select
              id="we-paciente"
              value={form.pacienteId}
              onChange={e => setForm(p => ({ ...p, pacienteId: e.target.value }))}
              required
            >
              <option value="">Seleccionar...</option>
              {pacientes.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="we-dentista">Dentista preferido</label>
            <select
              id="we-dentista"
              value={form.dentistaId}
              onChange={e => setForm(p => ({ ...p, dentistaId: e.target.value }))}
            >
              <option value="">Sin preferencia</option>
              {dentistas.map(d => (
                <option key={d.id} value={d.id}>{d.nombre}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="we-motivo">Motivo</label>
            <input
              id="we-motivo"
              value={form.motivo}
              onChange={e => setForm(p => ({ ...p, motivo: e.target.value }))}
            />
          </div>
          <div>
            <label htmlFor="we-notas">Notas</label>
            <textarea
              id="we-notas"
              value={form.notas}
              onChange={e => setForm(p => ({ ...p, notas: e.target.value }))}
              rows={2}
            />
          </div>
          <button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Agregar'}</button>
        </form>
      )}

      {listaFiltrada.length === 0 ? (
        <p>Lista de espera vacía</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha solicitud</th>
              <th>Paciente</th>
              <th>Teléfono</th>
              <th>Dentista preferido</th>
              <th>Motivo</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {listaFiltrada.map(e => (
              <tr key={e.id}>
                <td>{new Date(e.fecha_solicitud).toLocaleDateString('es-MX')}</td>
                <td>
                  <Link href={`/pacientes/${e.paciente.id}`}>
                    {e.paciente.nombre} {e.paciente.apellido}
                  </Link>
                </td>
                <td>{e.paciente.telefono}</td>
                <td>{e.dentista?.nombre || '—'}</td>
                <td>{e.motivo || '—'}</td>
                <td>{e.estado}</td>
                <td>
                  <select
                    value={e.estado}
                    onChange={ev => handleCambiarEstado(e.id, ev.target.value)}
                  >
                    {ESTADOS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  {' '}
                  <Link href={`/agenda/nueva-cita?pacienteId=${e.paciente.id}`}>
                    Agendar
                  </Link>
                  {' '}
                  {rol === 'ADMIN' && (
                    <button onClick={() => handleEliminar(e.id)}>Eliminar</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
