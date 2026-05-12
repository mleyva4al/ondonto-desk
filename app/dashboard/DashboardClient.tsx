'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'

interface Resumen {
  citasHoy: number
  citasPendientesHoy: number
  pacientesNuevosHoy: number
  ingresosHoy: number
  ingresosMes: number
  inventarioBajo: Array<{ id: string; nombre: string; cantidad: number; cantidad_minima: number; unidad: string }>
  citasProximas: Array<{
    id: string
    hora_inicio: string
    hora_fin: string
    motivo: string
    estado: string
    paciente: { nombre: string; apellido: string }
    dentista: { nombre: string }
  }>
}

export default function DashboardClient({ rol }: { rol: string }) {
  const [resumen, setResumen] = useState<Resumen | null>(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/dashboard/resumen')
      .then(r => r.json())
      .then(data => { setResumen(data); setLoading(false) })
  }, [])

  if (loading) return <p>Cargando...</p>
  if (!resumen) return <p>Error al cargar datos</p>

  const hoy = new Date().toLocaleDateString('es-MX', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })

  return (
    <section>
      <p>{hoy}</p>

      <section>
        <h2>Resumen del día</h2>
        <dl>
          <dt>Citas hoy</dt>
          <dd>{resumen.citasHoy}</dd>

          <dt>Citas pendientes</dt>
          <dd>{resumen.citasPendientesHoy}</dd>

          <dt>Pacientes nuevos hoy</dt>
          <dd>{resumen.pacientesNuevosHoy}</dd>

          {(rol === 'ADMIN' || rol === 'RECEPTIONIST') && (
            <>
              <dt>Ingresos hoy</dt>
              <dd>${resumen.ingresosHoy.toLocaleString('es-MX')}</dd>

              <dt>Ingresos del mes</dt>
              <dd>${resumen.ingresosMes.toLocaleString('es-MX')}</dd>
            </>
          )}
        </dl>
      </section>

      <section>
        <h2>Próximas citas de hoy</h2>
        {resumen.citasProximas.length === 0 ? (
          <p>No hay citas programadas</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Hora</th>
                <th>Paciente</th>
                <th>Dentista</th>
                <th>Motivo</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              {resumen.citasProximas.map(c => (
                <tr key={c.id}>
                  <td>{c.hora_inicio} - {c.hora_fin}</td>
                  <td>{c.paciente.nombre} {c.paciente.apellido}</td>
                  <td>{c.dentista.nombre}</td>
                  <td>{c.motivo || '—'}</td>
                  <td>{c.estado}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>

      {rol === 'ADMIN' && resumen.inventarioBajo.length > 0 && (
        <section>
          <h2>Alertas de inventario bajo</h2>
          <ul>
            {resumen.inventarioBajo.map(item => (
              <li key={item.id}>
                <strong>{item.nombre}</strong>: {item.cantidad} {item.unidad} (mínimo: {item.cantidad_minima})
              </li>
            ))}
          </ul>
        </section>
      )}
    </section>
  )
}
