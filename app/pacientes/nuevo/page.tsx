'use client'
// TODO: aplicar diseño
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import NavBar from '@/components/NavBar'

export default function NuevoPacientePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    telefono: '',
    email: '',
    fecha_nacimiento: '',
    direccion: '',
    alergias: '',
    notas: '',
  })

  function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)

    const res = await fetch('/api/pacientes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })

    setLoading(false)
    if (res.ok) {
      const paciente = await res.json()
      router.push(`/pacientes/${paciente.id}`)
    } else {
      setError('Error al registrar paciente')
    }
  }

  return (
    <div>
      <NavBar />
      <main>
        <h1>Nuevo Paciente</h1>
        <form onSubmit={handleSubmit}>
          <fieldset>
            <legend>Datos personales</legend>

            <div>
              <label htmlFor="nombre">Nombre *</label>
              <input id="nombre" name="nombre" value={form.nombre} onChange={handleChange} required />
            </div>

            <div>
              <label htmlFor="apellido">Apellido *</label>
              <input id="apellido" name="apellido" value={form.apellido} onChange={handleChange} required />
            </div>

            <div>
              <label htmlFor="telefono">Teléfono *</label>
              <input id="telefono" name="telefono" value={form.telefono} onChange={handleChange} required />
            </div>

            <div>
              <label htmlFor="email">Email</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
            </div>

            <div>
              <label htmlFor="fecha_nacimiento">Fecha de nacimiento</label>
              <input id="fecha_nacimiento" name="fecha_nacimiento" type="date" value={form.fecha_nacimiento} onChange={handleChange} />
            </div>

            <div>
              <label htmlFor="direccion">Dirección</label>
              <input id="direccion" name="direccion" value={form.direccion} onChange={handleChange} />
            </div>
          </fieldset>

          <fieldset>
            <legend>Información médica</legend>

            <div>
              <label htmlFor="alergias">Alergias</label>
              <textarea id="alergias" name="alergias" value={form.alergias} onChange={handleChange} rows={2} />
            </div>

            <div>
              <label htmlFor="notas">Notas adicionales</label>
              <textarea id="notas" name="notas" value={form.notas} onChange={handleChange} rows={3} />
            </div>
          </fieldset>

          {error && <p role="alert">{error}</p>}

          <div>
            <button type="submit" disabled={loading}>
              {loading ? 'Guardando...' : 'Registrar paciente'}
            </button>
            <button type="button" onClick={() => router.back()}>Cancelar</button>
          </div>
        </form>
      </main>
    </div>
  )
}
