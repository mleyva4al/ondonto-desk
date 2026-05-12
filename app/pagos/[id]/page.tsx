'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import { useParams } from 'next/navigation'
import NavBar from '@/components/NavBar'
import Link from 'next/link'

interface Pago {
  id: string
  monto_total: number
  monto_pagado: number
  saldo: number
  metodo_pago: string
  fecha: string
  paciente: { id: string; nombre: string; apellido: string }
  expediente: { id: string; diagnostico: string } | null
  abonos: Array<{ id: string; monto: number; metodo: string; fecha: string; notas: string | null }>
}

export default function PagoDetailPage() {
  const { id } = useParams<{ id: string }>()
  const [pago, setPago] = useState<Pago | null>(null)
  const [loading, setLoading] = useState(true)
  const [fetchError, setFetchError] = useState('')
  const [nuevoAbono, setNuevoAbono] = useState(false)
  const [formAbono, setFormAbono] = useState({ monto: '', metodo: 'EFECTIVO', notas: '' })
  const [savingAbono, setSavingAbono] = useState(false)
  const [errorAbono, setErrorAbono] = useState('')

  async function fetchPago() {
    const r = await fetch(`/api/pagos/${id}`)
    if (!r.ok) { setFetchError('No se pudo cargar el pago'); setLoading(false); return }
    const data = await r.json()
    setPago(data)
    setLoading(false)
  }

  useEffect(() => { fetchPago() }, [id])

  async function handleAbono(e: React.FormEvent) {
    e.preventDefault()
    setErrorAbono('')
    const monto = parseFloat(formAbono.monto)

    if (isNaN(monto) || monto <= 0) {
      setErrorAbono('El monto debe ser mayor a 0')
      return
    }
    if (pago && monto > pago.saldo) {
      setErrorAbono(`El monto no puede superar el saldo ($${pago.saldo.toLocaleString('es-MX')})`)
      return
    }

    setSavingAbono(true)
    const r = await fetch(`/api/pagos/${id}/abonos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...formAbono, monto }),
    })
    setSavingAbono(false)
    if (r.ok) {
      setNuevoAbono(false)
      setFormAbono({ monto: '', metodo: 'EFECTIVO', notas: '' })
      fetchPago()
    } else {
      setErrorAbono('Error al registrar el abono')
    }
  }

  if (loading) return <div><NavBar /><main><p>Cargando...</p></main></div>
  if (fetchError || !pago) return <div><NavBar /><main><p>{fetchError || 'No encontrado'}</p></main></div>

  return (
    <div>
      <NavBar />
      <main>
        <h1>Detalle de Pago</h1>
        <p>
          <Link href={`/pacientes/${pago.paciente.id}`}>← {pago.paciente.nombre} {pago.paciente.apellido}</Link>
        </p>

        <section>
          <h2>Resumen</h2>
          <dl>
            <dt>Fecha</dt>
            <dd>{new Date(pago.fecha).toLocaleDateString('es-MX')}</dd>
            <dt>Concepto</dt>
            <dd>
              {pago.expediente
                ? <Link href={`/expedientes/${pago.expediente.id}`}>{pago.expediente.diagnostico}</Link>
                : 'Pago general'}
            </dd>
            <dt>Total</dt>
            <dd>${pago.monto_total.toLocaleString('es-MX')}</dd>
            <dt>Total pagado</dt>
            <dd>${pago.monto_pagado.toLocaleString('es-MX')}</dd>
            <dt>Saldo</dt>
            <dd>${pago.saldo.toLocaleString('es-MX')}</dd>
            <dt>Método principal</dt>
            <dd>{pago.metodo_pago}</dd>
          </dl>
        </section>

        <section>
          <h2>Abonos ({pago.abonos.length})</h2>
          {pago.saldo > 0 && !nuevoAbono && (
            <button onClick={() => setNuevoAbono(true)}>+ Registrar abono</button>
          )}

          {nuevoAbono && (
            <form onSubmit={handleAbono}>
              <h3>Nuevo abono</h3>
              <div>
                <label htmlFor="monto">Monto *</label>
                <input
                  id="monto"
                  type="number"
                  min="0.01"
                  max={pago.saldo}
                  step="0.01"
                  value={formAbono.monto}
                  onChange={e => setFormAbono(p => ({ ...p, monto: e.target.value }))}
                  required
                />
                <small>Saldo disponible: ${pago.saldo.toLocaleString('es-MX')}</small>
              </div>
              <div>
                <label htmlFor="metodo">Método</label>
                <select id="metodo" value={formAbono.metodo} onChange={e => setFormAbono(p => ({ ...p, metodo: e.target.value }))}>
                  <option value="EFECTIVO">EFECTIVO</option>
                  <option value="TARJETA">TARJETA</option>
                  <option value="TRANSFERENCIA">TRANSFERENCIA</option>
                </select>
              </div>
              <div>
                <label htmlFor="notas">Notas</label>
                <input id="notas" value={formAbono.notas} onChange={e => setFormAbono(p => ({ ...p, notas: e.target.value }))} />
              </div>
              {errorAbono && <p role="alert">{errorAbono}</p>}
              <button type="submit" disabled={savingAbono}>{savingAbono ? 'Guardando...' : 'Registrar abono'}</button>
              <button type="button" onClick={() => setNuevoAbono(false)}>Cancelar</button>
            </form>
          )}

          {pago.abonos.length === 0 ? (
            <p>Sin abonos registrados</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Monto</th>
                  <th>Método</th>
                  <th>Notas</th>
                </tr>
              </thead>
              <tbody>
                {pago.abonos.map(a => (
                  <tr key={a.id}>
                    <td>{new Date(a.fecha).toLocaleDateString('es-MX')}</td>
                    <td>${a.monto.toLocaleString('es-MX')}</td>
                    <td>{a.metodo}</td>
                    <td>{a.notas || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </main>
    </div>
  )
}
