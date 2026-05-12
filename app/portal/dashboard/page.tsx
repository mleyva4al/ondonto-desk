'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'

interface PacientePortal {
  id: string
  nombre: string
  apellido: string
  telefono: string
  email: string | null
  alergias: string | null
  consultorio: { nombre: string; telefono: string; direccion: string }
  citas: Array<{
    id: string
    fecha: string
    hora_inicio: string
    hora_fin: string
    estado: string
    motivo: string | null
    dentista: { nombre: string }
  }>
  pagos: Array<{
    id: string
    fecha: string
    monto_total: number
    monto_pagado: number
    saldo: number
    metodo_pago: string
    abonos: Array<{ id: string; monto: number; fecha: string }>
  }>
  expedientes: Array<{
    id: string
    fecha: string
    diagnostico: string
    estatus: string
    dentista: { nombre: string }
    tratamiento: { nombre: string } | null
  }>
}

export default function PortalDashboardPage() {
  const router = useRouter()
  const [paciente, setPaciente] = useState<PacientePortal | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<'citas' | 'expediente' | 'pagos'>('citas')

  useEffect(() => {
    fetch('/api/portal/me')
      .then(r => {
        if (r.status === 401) { router.push('/portal'); return null }
        if (!r.ok) { setLoading(false); return null }
        return r.json()
      })
      .then(d => { if (d) { setPaciente(d); setLoading(false) } })
      .catch(() => setLoading(false))
  }, [])

  async function handleSalir() {
    await fetch('/api/portal/logout', { method: 'POST' })
    router.push('/portal')
  }

  if (loading) return <main><p>Cargando...</p></main>
  if (!paciente) return null

  const hoy = new Date()
  const citasFuturas = paciente.citas.filter(c =>
    new Date(c.fecha) >= hoy && (c.estado === 'PROGRAMADA' || c.estado === 'CONFIRMADA')
  )
  const saldoPendiente = paciente.pagos.reduce((acc, p) => acc + p.saldo, 0)

  return (
    <main>
      <header>
        <h1>Bienvenido, {paciente.nombre} {paciente.apellido}</h1>
        <p>{paciente.consultorio.nombre}</p>
        <button onClick={handleSalir}>Cerrar sesión</button>
      </header>

      <section>
        <h2>Resumen</h2>
        <dl>
          <dt>Próximas citas</dt>
          <dd>{citasFuturas.length}</dd>
          {saldoPendiente > 0 && (
            <>
              <dt>Saldo pendiente</dt>
              <dd>${saldoPendiente.toLocaleString('es-MX')}</dd>
            </>
          )}
          {paciente.alergias && (
            <>
              <dt>Alergias registradas</dt>
              <dd>{paciente.alergias}</dd>
            </>
          )}
        </dl>
      </section>

      <nav>
        <button onClick={() => setTab('citas')} aria-pressed={tab === 'citas'}>
          Mis citas ({paciente.citas.length})
        </button>
        <button onClick={() => setTab('expediente')} aria-pressed={tab === 'expediente'}>
          Mi expediente ({paciente.expedientes.length})
        </button>
        <button onClick={() => setTab('pagos')} aria-pressed={tab === 'pagos'}>
          Mis pagos ({paciente.pagos.length})
        </button>
      </nav>

      {tab === 'citas' && (
        <section>
          <h2>Mis citas</h2>
          {paciente.citas.length === 0 ? (
            <p>No tienes citas registradas</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Hora</th>
                  <th>Dentista</th>
                  <th>Motivo</th>
                  <th>Estado</th>
                </tr>
              </thead>
              <tbody>
                {paciente.citas.map(c => (
                  <tr key={c.id}>
                    <td>{new Date(c.fecha).toLocaleDateString('es-MX')}</td>
                    <td>{c.hora_inicio} - {c.hora_fin}</td>
                    <td>{c.dentista.nombre}</td>
                    <td>{c.motivo || '—'}</td>
                    <td>{c.estado}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {tab === 'expediente' && (
        <section>
          <h2>Mi expediente clínico</h2>
          {paciente.expedientes.length === 0 ? (
            <p>Sin expedientes registrados</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Diagnóstico</th>
                  <th>Tratamiento</th>
                  <th>Dentista</th>
                  <th>Estatus</th>
                </tr>
              </thead>
              <tbody>
                {paciente.expedientes.map(exp => (
                  <tr key={exp.id}>
                    <td>{new Date(exp.fecha).toLocaleDateString('es-MX')}</td>
                    <td>{exp.diagnostico}</td>
                    <td>{exp.tratamiento?.nombre || '—'}</td>
                    <td>{exp.dentista.nombre}</td>
                    <td>{exp.estatus}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {tab === 'pagos' && (
        <section>
          <h2>Mis pagos</h2>
          {paciente.pagos.length === 0 ? (
            <p>Sin pagos registrados</p>
          ) : (
            paciente.pagos.map(pago => (
              <article key={pago.id}>
                <dl>
                  <dt>Fecha</dt>
                  <dd>{new Date(pago.fecha).toLocaleDateString('es-MX')}</dd>
                  <dt>Total</dt>
                  <dd>${pago.monto_total.toLocaleString('es-MX')}</dd>
                  <dt>Pagado</dt>
                  <dd>${pago.monto_pagado.toLocaleString('es-MX')}</dd>
                  <dt>Saldo</dt>
                  <dd>{pago.saldo > 0 ? `$${pago.saldo.toLocaleString('es-MX')}` : 'Saldado'}</dd>
                </dl>
                {pago.abonos.length > 0 && (
                  <details>
                    <summary>Ver abonos ({pago.abonos.length})</summary>
                    <ul>
                      {pago.abonos.map(a => (
                        <li key={a.id}>
                          ${a.monto.toLocaleString('es-MX')} — {new Date(a.fecha).toLocaleDateString('es-MX')}
                        </li>
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            ))
          )}
        </section>
      )}

      <footer>
        <p>¿Necesitas una cita? Llámanos: {paciente.consultorio.telefono}</p>
        <p>{paciente.consultorio.direccion}</p>
      </footer>
    </main>
  )
}
