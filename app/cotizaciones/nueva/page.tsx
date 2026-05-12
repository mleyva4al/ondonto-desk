'use client'
// TODO: aplicar diseño
import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import NavBar from '@/components/NavBar'

interface Paciente { id: string; nombre: string; apellido: string }
interface Tratamiento { id: string; nombre: string; precio_base: number }

interface Item {
  descripcion: string
  cantidad: number
  precio_unitario: number
  subtotal: number
  tratamientoId: string
}

function NuevaCotizacionForm() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const pacienteIdParam = searchParams.get('pacienteId') || ''

  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [tratamientos, setTratamientos] = useState<Tratamiento[]>([])
  const [pacienteId, setPacienteId] = useState(pacienteIdParam)
  const [validez, setValidez] = useState(30)
  const [notas, setNotas] = useState('')
  const [items, setItems] = useState<Item[]>([
    { descripcion: '', cantidad: 1, precio_unitario: 0, subtotal: 0, tratamientoId: '' },
  ])
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([
      fetch('/api/pacientes?limit=200').then(r => r.json()),
      fetch('/api/tratamientos').then(r => r.json()),
    ]).then(([pac, trat]) => {
      setPacientes(pac.pacientes || [])
      setTratamientos(Array.isArray(trat) ? trat : [])
    })
  }, [])

  function actualizarItem(index: number, campo: keyof Item, valor: string | number) {
    setItems(prev => {
      const next = [...prev]
      next[index] = { ...next[index], [campo]: valor }
      if (campo === 'tratamientoId') {
        const t = tratamientos.find(t => t.id === valor)
        if (t) {
          next[index].descripcion = t.nombre
          next[index].precio_unitario = t.precio_base
        }
      }
      next[index].subtotal = next[index].cantidad * next[index].precio_unitario
      return next
    })
  }

  function agregarItem() {
    setItems(prev => [...prev, { descripcion: '', cantidad: 1, precio_unitario: 0, subtotal: 0, tratamientoId: '' }])
  }

  function eliminarItem(index: number) {
    setItems(prev => prev.filter((_, i) => i !== index))
  }

  const total = items.reduce((acc, i) => acc + i.subtotal, 0)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!pacienteId) { setError('Selecciona un paciente'); return }
    if (items.some(i => !i.descripcion)) { setError('Todos los conceptos deben tener descripción'); return }
    setSaving(true)
    const res = await fetch('/api/cotizaciones', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ pacienteId, validez_dias: validez, notas, items }),
    })
    setSaving(false)
    if (res.ok) {
      const c = await res.json()
      router.push(`/cotizaciones/${c.id}`)
    } else {
      setError('Error al crear cotización')
    }
  }

  return (
    <div>
      <NavBar />
      <main>
        <h1>Nueva Cotización</h1>
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="paciente">Paciente *</label>
            <select id="paciente" value={pacienteId} onChange={e => setPacienteId(e.target.value)} required>
              <option value="">Seleccionar...</option>
              {pacientes.map(p => (
                <option key={p.id} value={p.id}>{p.nombre} {p.apellido}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="validez">Validez (días)</label>
            <input
              id="validez"
              type="number"
              min="1"
              value={validez}
              onChange={e => setValidez(parseInt(e.target.value))}
            />
          </div>

          <section>
            <h2>Conceptos</h2>
            {items.map((item, i) => (
              <div key={i}>
                <div>
                  <label>Tratamiento (opcional)</label>
                  <select value={item.tratamientoId} onChange={e => actualizarItem(i, 'tratamientoId', e.target.value)}>
                    <option value="">— Personalizado —</option>
                    {tratamientos.map(t => (
                      <option key={t.id} value={t.id}>{t.nombre} (${t.precio_base})</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label>Descripción *</label>
                  <input
                    value={item.descripcion}
                    onChange={e => actualizarItem(i, 'descripcion', e.target.value)}
                    required
                  />
                </div>
                <div>
                  <label>Cantidad</label>
                  <input
                    type="number"
                    min="1"
                    value={item.cantidad}
                    onChange={e => actualizarItem(i, 'cantidad', parseInt(e.target.value))}
                  />
                </div>
                <div>
                  <label>Precio unitario</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={item.precio_unitario}
                    onChange={e => actualizarItem(i, 'precio_unitario', parseFloat(e.target.value))}
                  />
                </div>
                <div>
                  <label>Subtotal</label>
                  <output>${item.subtotal.toLocaleString('es-MX')}</output>
                </div>
                {items.length > 1 && (
                  <button type="button" onClick={() => eliminarItem(i)}>Eliminar</button>
                )}
              </div>
            ))}
            <button type="button" onClick={agregarItem}>+ Agregar concepto</button>
          </section>

          <p><strong>Total: ${total.toLocaleString('es-MX')}</strong></p>

          <div>
            <label htmlFor="notas">Notas</label>
            <textarea id="notas" value={notas} onChange={e => setNotas(e.target.value)} rows={3} />
          </div>

          {error && <p role="alert">{error}</p>}

          <div>
            <button type="submit" disabled={saving}>{saving ? 'Guardando...' : 'Crear cotización'}</button>
            <button type="button" onClick={() => router.back()}>Cancelar</button>
          </div>
        </form>
      </main>
    </div>
  )
}

export default function NuevaCotizacionPage() {
  return (
    <Suspense fallback={<p>Cargando...</p>}>
      <NuevaCotizacionForm />
    </Suspense>
  )
}
