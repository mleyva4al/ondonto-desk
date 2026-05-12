'use client'
// TODO: aplicar diseño
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Pago {
  id: string
  monto_total: number
  monto_pagado: number
  saldo: number
  metodo_pago: string
  fecha: string
  paciente: { id: string; nombre: string; apellido: string }
  expediente: { diagnostico: string } | null
}

export default function PagosClient() {
  const [pagos, setPagos] = useState<Pago[]>([])
  const [loading, setLoading] = useState(true)
  const [soloConSaldo, setSoloConSaldo] = useState(false)
  const [desde, setDesde] = useState('')
  const [hasta, setHasta] = useState('')

  const fetchPagos = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams()
    if (soloConSaldo) params.set('conSaldo', 'true')
    if (desde) params.set('desde', desde)
    if (hasta) params.set('hasta', hasta)
    fetch(`/api/pagos?${params}`)
      .then(r => r.json())
      .then(data => { setPagos(Array.isArray(data) ? data : []); setLoading(false) })
  }, [soloConSaldo, desde, hasta])

  useEffect(() => { fetchPagos() }, [fetchPagos])

  const totalSaldo = pagos.reduce((acc, p) => acc + p.saldo, 0)
  const totalCobrado = pagos.reduce((acc, p) => acc + p.monto_pagado, 0)

  return (
    <section>
      <div>
        <label>
          <input
            type="checkbox"
            checked={soloConSaldo}
            onChange={e => setSoloConSaldo(e.target.checked)}
          />
          {' '}Solo con saldo pendiente
        </label>
      </div>

      <div>
        <label htmlFor="desde">Desde:</label>
        <input id="desde" type="date" value={desde} onChange={e => setDesde(e.target.value)} />
        <label htmlFor="hasta">Hasta:</label>
        <input id="hasta" type="date" value={hasta} onChange={e => setHasta(e.target.value)} />
        <button onClick={fetchPagos}>Filtrar</button>
        <button onClick={() => { setDesde(''); setHasta(''); setSoloConSaldo(false) }}>Limpiar</button>
      </div>

      <p>
        Cobrado: <strong>${totalCobrado.toLocaleString('es-MX')}</strong> |
        Saldo pendiente: <strong>${totalSaldo.toLocaleString('es-MX')}</strong>
      </p>

      {loading ? <p>Cargando...</p> : pagos.length === 0 ? (
        <p>No hay pagos para los filtros seleccionados</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Concepto</th>
              <th>Total</th>
              <th>Pagado</th>
              <th>Saldo</th>
              <th>Método</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pagos.map(p => (
              <tr key={p.id}>
                <td>{new Date(p.fecha).toLocaleDateString('es-MX')}</td>
                <td>
                  <Link href={`/pacientes/${p.paciente.id}`}>
                    {p.paciente.nombre} {p.paciente.apellido}
                  </Link>
                </td>
                <td>{p.expediente?.diagnostico || 'Pago general'}</td>
                <td>${p.monto_total.toLocaleString('es-MX')}</td>
                <td>${p.monto_pagado.toLocaleString('es-MX')}</td>
                <td>{p.saldo > 0 ? `$${p.saldo.toLocaleString('es-MX')}` : 'Saldado'}</td>
                <td>{p.metodo_pago}</td>
                <td><Link href={`/pagos/${p.id}`}>Detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
