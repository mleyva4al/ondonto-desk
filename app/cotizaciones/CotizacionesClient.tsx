'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Cotizacion {
  id: string
  fecha: string
  estatus: string
  total: number
  validez_dias: number
  paciente: { id: string; nombre: string; apellido: string }
  items: { id: string }[]
}

export default function CotizacionesClient() {
  const [cotizaciones, setCotizaciones] = useState<Cotizacion[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/cotizaciones')
      .then(r => { if (!r.ok) throw new Error('Error al cargar'); return r.json() })
      .then(d => { setCotizaciones(Array.isArray(d) ? d : []); setLoading(false) })
      .catch(() => setLoading(false))
  }, [])

  if (loading) return <p>Cargando...</p>

  return (
    <section>
      <Link href="/cotizaciones/nueva"><button>+ Nueva cotización</button></Link>

      {cotizaciones.length === 0 ? (
        <p>No hay cotizaciones registradas</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Conceptos</th>
              <th>Total</th>
              <th>Validez</th>
              <th>Estatus</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {cotizaciones.map(c => (
              <tr key={c.id}>
                <td>{new Date(c.fecha).toLocaleDateString('es-MX')}</td>
                <td>
                  <Link href={`/pacientes/${c.paciente.id}`}>
                    {c.paciente.nombre} {c.paciente.apellido}
                  </Link>
                </td>
                <td>{c.items.length} concepto(s)</td>
                <td>${c.total.toLocaleString('es-MX')}</td>
                <td>{c.validez_dias} días</td>
                <td>{c.estatus}</td>
                <td><Link href={`/cotizaciones/${c.id}`}>Ver / PDF</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
