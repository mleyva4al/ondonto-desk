'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

interface Expediente {
  id: string
  fecha: string
  diagnostico: string
  notas_clinicas: string | null
  costo: number
  estatus: string
  paciente: { id: string; nombre: string; apellido: string }
  dentista: { nombre: string }
  tratamiento: { nombre: string; descripcion: string | null } | null
  pagos: Array<{
    id: string
    monto_total: number
    monto_pagado: number
    saldo: number
    metodo_pago: string
    fecha: string
    abonos: Array<{ id: string; monto: number; metodo: string; fecha: string; notas: string | null }>
  }>
}

const ESTATUSES = ['PENDIENTE', 'EN_PROCESO', 'COMPLETADO']

export default function ExpedienteDetailPage() {
  const { id } = useParams<{ id: string }>()
  // const router = useRouter()
  const [expediente, setExpediente] = useState<Expediente | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [editando, setEditando] = useState(false)
  const [nuevoEstatus, setNuevoEstatus] = useState('')
  const [nuevoPago, setNuevoPago] = useState(false)
  const [formPago, setFormPago] = useState({ monto_total: '', monto_pagado: '', metodo_pago: 'EFECTIVO' })
  const [savingPago, setSavingPago] = useState(false)
  const [errorPago, setErrorPago] = useState('')

  async function fetchExpediente() {
    const r = await fetch(`/api/expedientes/${id}`)
    if (!r.ok) { setError('No se pudo cargar el expediente'); setLoading(false); return }
    const data = await r.json()
    setExpediente(data)
    setLoading(false)
  }

  useEffect(() => { fetchExpediente() }, [id])

  async function handleCambiarEstatus() {
    if (!nuevoEstatus) return
    const r = await fetch(`/api/expedientes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estatus: nuevoEstatus }),
    })
    if (r.ok) {
      setEditando(false)
      fetchExpediente()
    }
  }

  async function handleCrearPago(e: React.FormEvent) {
    e.preventDefault()
    setErrorPago('')
    const total = parseFloat(formPago.monto_total)
    const pagado = parseFloat(formPago.monto_pagado) || 0

    if (isNaN(total) || total <= 0) {
      setErrorPago('El monto total debe ser mayor a 0')
      return
    }
    if (pagado < 0 || pagado > total) {
      setErrorPago('El anticipo no puede ser negativo ni mayor al total')
      return
    }

    setSavingPago(true)
    const r = await fetch('/api/pagos', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        pacienteId: expediente!.paciente.id,
        expedienteId: id,
        monto_total: total,
        monto_pagado: pagado,
        metodo_pago: formPago.metodo_pago,
      }),
    })
    setSavingPago(false)
    if (r.ok) {
      setNuevoPago(false)
      setFormPago({ monto_total: '', monto_pagado: '', metodo_pago: 'EFECTIVO' })
      fetchExpediente()
    } else {
      setErrorPago('Error al crear el pago')
    }
  }

  if (loading) return <div><NavBar /><main><p>Cargando...</p></main></div>
  if (error || !expediente) return <div><NavBar /><main><p>{error || 'No encontrado'}</p></main></div>

  return (
    <div>
      <NavBar />
      <main>
        <h1>Expediente Clínico</h1>
        <p><Link href={`/pacientes/${expediente.paciente.id}`}>← {expediente.paciente.nombre} {expediente.paciente.apellido}</Link></p>

        <section>
          <h2>Información del expediente</h2>
          <dl>
            <dt>Fecha</dt>
            <dd>{new Date(expediente.fecha).toLocaleDateString('es-MX')}</dd>
            <dt>Dentista</dt>
            <dd>{expediente.dentista.nombre}</dd>
            <dt>Tratamiento</dt>
            <dd>{expediente.tratamiento?.nombre || '—'}</dd>
            <dt>Diagnóstico</dt>
            <dd>{expediente.diagnostico}</dd>
            <dt>Notas clínicas</dt>
            <dd>{expediente.notas_clinicas || '—'}</dd>
            <dt>Costo</dt>
            <dd>${expediente.costo.toLocaleString('es-MX')}</dd>
            <dt>Estatus</dt>
            <dd>
              {editando ? (
                <span>
                  <select value={nuevoEstatus || expediente.estatus} onChange={e => setNuevoEstatus(e.target.value)}>
                    {ESTATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button onClick={handleCambiarEstatus}>Guardar</button>
                  <button onClick={() => setEditando(false)}>Cancelar</button>
                </span>
              ) : (
                <span>
                  {expediente.estatus}
                  <button onClick={() => { setEditando(true); setNuevoEstatus(expediente.estatus) }}>Cambiar</button>
                </span>
              )}
            </dd>
          </dl>
        </section>

        <section>
          <h2>Pagos</h2>
          {!nuevoPago && (
            <button onClick={() => setNuevoPago(true)}>+ Registrar pago</button>
          )}

          {nuevoPago && (
            <form onSubmit={handleCrearPago}>
              <h3>Nuevo pago</h3>
              <div>
                <label htmlFor="monto_total">Monto total *</label>
                <input
                  id="monto_total"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={formPago.monto_total}
                  onChange={e => setFormPago(p => ({ ...p, monto_total: e.target.value }))}
                  required
                  placeholder={String(expediente.costo)}
                />
              </div>
              <div>
                <label htmlFor="monto_pagado">Anticipo inicial</label>
                <input
                  id="monto_pagado"
                  type="number"
                  min="0"
                  step="0.01"
                  value={formPago.monto_pagado}
                  onChange={e => setFormPago(p => ({ ...p, monto_pagado: e.target.value }))}
                />
              </div>
              <div>
                <label htmlFor="metodo_pago">Método de pago</label>
                <select
                  id="metodo_pago"
                  value={formPago.metodo_pago}
                  onChange={e => setFormPago(p => ({ ...p, metodo_pago: e.target.value }))}
                >
                  <option value="EFECTIVO">EFECTIVO</option>
                  <option value="TARJETA">TARJETA</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                </select>
              </div>
              {errorPago && <p role="alert">{errorPago}</p>}
              <button type="submit" disabled={savingPago}>{savingPago ? 'Guardando...' : 'Crear pago'}</button>
              <button type="button" onClick={() => setNuevoPago(false)}>Cancelar</button>
            </form>
          )}

          {expediente.pagos.length === 0 ? (
            <p>Sin pagos registrados</p>
          ) : (
            expediente.pagos.map(pago => (
              <article key={pago.id}>
                <p>
                  Total: ${pago.monto_total.toLocaleString('es-MX')} |
                  Pagado: ${pago.monto_pagado.toLocaleString('es-MX')} |
                  Saldo: ${pago.saldo.toLocaleString('es-MX')} |
                  {pago.metodo_pago} |
                  {new Date(pago.fecha).toLocaleDateString('es-MX')}
                </p>
                <Link href={`/pagos/${pago.id}`}>Ver y abonar</Link>
              </article>
            ))
          )}
        </section>
      </main>
    </div>
  )
}
