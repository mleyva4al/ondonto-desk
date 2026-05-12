'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import Link from 'next/link'
import OdontogramaComponent from '@/components/Odontograma'

type TabType = 'info' | 'expediente' | 'odontograma' | 'pagos' | 'citas' | 'planes' | 'recetas' | 'consentimientos'

interface Paciente {
  id: string
  nombre: string
  apellido: string
  telefono: string
  email: string | null
  fecha_nacimiento: string | null
  direccion: string | null
  alergias: string | null
  notas: string | null
  portal_activo: boolean
  citas: Cita[]
  expedientes: Expediente[]
  odontograma: { id: string; datos_json: Record<string, string> } | null
  pagos: Pago[]
}

interface Cita {
  id: string
  fecha: string
  hora_inicio: string
  hora_fin: string
  estado: string
  motivo: string | null
  dentista: { nombre: string }
}

interface Expediente {
  id: string
  fecha: string
  diagnostico: string
  estatus: string
  costo: number
  dentista: { nombre: string }
  tratamiento: { nombre: string } | null
}

interface Pago {
  id: string
  monto_total: number
  monto_pagado: number
  saldo: number
  metodo_pago: string
  fecha: string
  abonos: { id: string; monto: number; metodo: string; fecha: string }[]
}

interface FasePlan {
  id: string
  descripcion: string
  estado: 'PENDIENTE' | 'EN_CURSO' | 'TERMINADO'
  orden: number
  notas: string | null
  tratamiento: { nombre: string } | null
}

interface Plan {
  id: string
  nombre: string
  notas: string | null
  createdAt: string
  fases: FasePlan[]
}

interface Medicamento {
  nombre: string
  dosis: string
  frecuencia: string
  duracion: string
}

interface Receta {
  id: string
  createdAt: string
  diagnostico: string | null
  notas: string | null
  medicamentos: Medicamento[]
  dentista: { nombre: string }
}

interface Consentimiento {
  id: string
  tipo: string
  texto: string
  firmado: boolean
  fecha_firma: string | null
  createdAt: string
}

// interface Tratamiento {
//   id: string
//   nombre: string
//   precio_base: number
// }

export default function PacienteDetailClient({ id, rol }: { id: string; rol: string }) {
  const [paciente, setPaciente] = useState<Paciente | null>(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState<TabType>('info')
  const [portalPassword, setPortalPassword] = useState('')
  const [savingPortal, setSavingPortal] = useState(false)

  // Planes de tratamiento
  const [planes, setPlanes] = useState<Plan[] | null>(null)
  // const [tratamientos, setTratamientos] = useState<Tratamiento[]>([])
  // const [nuevoPlan, setNuevoPlan] = useState(false)
  // const [formPlan, setFormPlan] = useState({ nombre: '', notas: '' })
  // const [savingPlan, setSavingPlan] = useState(false)
  // const [formFase, setFormFase] = useState<Record<string, { descripcion: string; tratamientoId: string; notas: string }>>({})
  // const [agregandoFase, setAgregandoFase] = useState<string | null>(null)

  // Recetas
  const [recetas, setRecetas] = useState<Receta[] | null>(null)
  // const [nuevaReceta, setNuevaReceta] = useState(false)
  // const [formReceta, setFormReceta] = useState({ dentistaId: userId, diagnostico: '', notas: '' })
  // const [medicamentos, setMedicamentos] = useState([{ nombre: '', dosis: '', frecuencia: '', duracion: '' }])
  // const [savingReceta, setSavingReceta] = useState(false)
  // const [dentistasLista, setDentistasLista] = useState<{ id: string; nombre: string }[]>([])

  // Consentimientos
  const [consentimientos, setConsentimientos] = useState<Consentimiento[] | null>(null)
  // const [nuevoConsentimiento, setNuevoConsentimiento] = useState(false)
  // const [formConsentimiento, setFormConsentimiento] = useState({ tipo: '', texto: '' })
  // const [savingConsentimiento, setSavingConsentimiento] = useState(false)

  useEffect(() => {
    fetch(`/api/pacientes/${id}`)
      .then(r => r.json())
      .then(data => { setPaciente(data); setLoading(false) })
  }, [id])

  useEffect(() => {
    if (tab === 'planes' && planes === null) {
      fetch(`/api/planes?pacienteId=${id}`).then(r => r.json()).then(d => setPlanes(Array.isArray(d) ? d : []))
      // fetch('/api/tratamientos').then(r => r.json()).then(d => setTratamientos(Array.isArray(d) ? d : []))
    }
    if (tab === 'recetas' && recetas === null) {
      fetch(`/api/recetas?pacienteId=${id}`).then(r => r.json()).then(d => setRecetas(Array.isArray(d) ? d : []))
      // fetch('/api/usuarios?rol=DENTIST').then(r => r.json()).then(d => setDentistasLista(Array.isArray(d) ? d : []))
    }
    if (tab === 'consentimientos' && consentimientos === null) {
      fetch(`/api/consentimientos?pacienteId=${id}`).then(r => r.json()).then(d => setConsentimientos(Array.isArray(d) ? d : []))
    }
  }, [tab, id, planes, recetas, consentimientos])

  if (loading) return <p>Cargando...</p>
  if (!paciente) return <p>Paciente no encontrado</p>

  const edad = paciente.fecha_nacimiento
    ? Math.floor((Date.now() - new Date(paciente.fecha_nacimiento).getTime()) / (365.25 * 24 * 3600 * 1000))
    : null

  const saldoPendiente = paciente.pagos.reduce((acc, p) => acc + p.saldo, 0)

  return (
    <section>
      <h1>{paciente.nombre} {paciente.apellido}</h1>
      <p>Tel: {paciente.telefono} {paciente.email && `| Email: ${paciente.email}`}</p>
      {edad && <p>Edad: {edad} años</p>}
      {paciente.alergias && <p><strong>Alergias:</strong> {paciente.alergias}</p>}
      {saldoPendiente > 0 && <p><strong>Saldo pendiente:</strong> ${saldoPendiente.toLocaleString('es-MX')}</p>}

      <nav>
        <button onClick={() => setTab('info')} aria-pressed={tab === 'info'}>Información</button>
        <button onClick={() => setTab('expediente')} aria-pressed={tab === 'expediente'}>Expediente</button>
        <button onClick={() => setTab('odontograma')} aria-pressed={tab === 'odontograma'}>Odontograma</button>
        <button onClick={() => setTab('pagos')} aria-pressed={tab === 'pagos'}>Pagos</button>
        <button onClick={() => setTab('citas')} aria-pressed={tab === 'citas'}>Citas</button>
        <button onClick={() => setTab('planes')} aria-pressed={tab === 'planes'}>Plan de tratamiento</button>
        <button onClick={() => setTab('recetas')} aria-pressed={tab === 'recetas'}>Recetas</button>
        <button onClick={() => setTab('consentimientos')} aria-pressed={tab === 'consentimientos'}>Consentimientos</button>
      </nav>

      {tab === 'info' && (
        <section>
          <h2>Información general</h2>
          <dl>
            <dt>Teléfono</dt><dd>{paciente.telefono}</dd>
            <dt>Email</dt><dd>{paciente.email || '—'}</dd>
            <dt>Fecha de nacimiento</dt>
            <dd>{paciente.fecha_nacimiento ? new Date(paciente.fecha_nacimiento).toLocaleDateString('es-MX') : '—'}</dd>
            <dt>Dirección</dt><dd>{paciente.direccion || '—'}</dd>
            <dt>Alergias</dt><dd>{paciente.alergias || '—'}</dd>
            <dt>Notas</dt><dd>{paciente.notas || '—'}</dd>
          </dl>
          <Link href={`/agenda/nueva-cita?pacienteId=${id}`}><button>Agendar cita</button></Link>
          <Link href={`/cotizaciones/nueva?pacienteId=${id}`}><button>Nueva cotización</button></Link>

          {(rol === 'ADMIN' || rol === 'RECEPTIONIST') && (
            <section>
              <h3>Portal del paciente</h3>
              <p>Estado: <strong>{paciente.portal_activo ? 'Activo' : 'Inactivo'}</strong></p>
              {!paciente.portal_activo ? (
                <div>
                  <label htmlFor="portal-pw">Contraseña para el paciente</label>
                  <input
                    id="portal-pw"
                    type="password"
                    value={portalPassword}
                    onChange={e => setPortalPassword(e.target.value)}
                    placeholder="Mínimo 6 caracteres"
                  />
                  <button
                    disabled={savingPortal || portalPassword.length < 6}
                    onClick={async () => {
                      setSavingPortal(true)
                      await fetch('/api/portal/activar', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ pacienteId: id, password: portalPassword }),
                      })
                      setSavingPortal(false)
                      setPortalPassword('')
                      fetch(`/api/pacientes/${id}`).then(r => r.json()).then(setPaciente)
                    }}
                  >
                    {savingPortal ? 'Activando...' : 'Activar portal'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={async () => {
                    await fetch('/api/portal/activar', {
                      method: 'DELETE',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ pacienteId: id }),
                    })
                    fetch(`/api/pacientes/${id}`).then(r => r.json()).then(setPaciente)
                  }}
                >
                  Desactivar portal
                </button>
              )}
              <p><small>El paciente accede en: /portal con su email y la contraseña asignada</small></p>
            </section>
          )}
        </section>
      )}

      {tab === 'expediente' && (
        <section>
          <h2>Expediente clínico</h2>
          {(rol === 'ADMIN' || rol === 'DENTIST') && (
            <Link href={`/expedientes/nuevo?pacienteId=${id}`}><button>+ Nuevo expediente</button></Link>
          )}
          {paciente.expedientes.length === 0 ? (
            <p>Sin expedientes</p>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>Fecha</th>
                  <th>Diagnóstico</th>
                  <th>Tratamiento</th>
                  <th>Costo</th>
                  <th>Estatus</th>
                  <th>Dentista</th>
                </tr>
              </thead>
              <tbody>
                {paciente.expedientes.map(exp => (
                  <tr key={exp.id}>
                    <td>{new Date(exp.fecha).toLocaleDateString('es-MX')}</td>
                    <td><Link href={`/expedientes/${exp.id}`}>{exp.diagnostico}</Link></td>
                    <td>{exp.tratamiento?.nombre || '—'}</td>
                    <td>${exp.costo.toLocaleString('es-MX')}</td>
                    <td>{exp.estatus}</td>
                    <td>{exp.dentista.nombre}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {tab === 'odontograma' && (
        <section>
          <h2>Odontograma</h2>
          {paciente.odontograma ? (
            <OdontogramaComponent
              pacienteId={id}
              initialData={paciente.odontograma.datos_json}
              readonly={rol === 'RECEPTIONIST'}
            />
          ) : (
            <p>Sin odontograma</p>
          )}
        </section>
      )}

      {tab === 'pagos' && (
        <section>
          <h2>Pagos y saldo</h2>
          {paciente.pagos.length === 0 ? (
            <p>Sin pagos registrados</p>
          ) : (
            paciente.pagos.map(pago => (
              <article key={pago.id}>
                <p>
                  <strong>${pago.monto_total.toLocaleString('es-MX')}</strong>
                  {' '}| Pagado: ${pago.monto_pagado.toLocaleString('es-MX')}
                  {' '}| Saldo: ${pago.saldo.toLocaleString('es-MX')}
                  {' '}| {pago.metodo_pago}
                  {' '}| {new Date(pago.fecha).toLocaleDateString('es-MX')}
                </p>
                <Link href={`/pagos/${pago.id}`}>Ver detalle</Link>
                {pago.abonos.length > 0 && (
                  <details>
                    <summary>Abonos ({pago.abonos.length})</summary>
                    <ul>
                      {pago.abonos.map(a => (
                        <li key={a.id}>${a.monto.toLocaleString('es-MX')} — {a.metodo} — {new Date(a.fecha).toLocaleDateString('es-MX')}</li>
                      ))}
                    </ul>
                  </details>
                )}
              </article>
            ))
          )}
        </section>
      )}

      {tab === 'citas' && (
        <section>
          <h2>Historial de citas</h2>
          {paciente.citas.length === 0 ? (
            <p>Sin citas registradas</p>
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
    </section>
  )
}
