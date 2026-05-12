'use client'
// TODO: aplicar diseño
import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Expediente {
  id: string
  fecha: string
  diagnostico: string
  estatus: string
  costo: number
  paciente: { id: string; nombre: string; apellido: string }
  dentista: { nombre: string }
  tratamiento: { nombre: string } | null
}

export default function ExpedientesClient({ rol }: { rol: string }) {
  const [expedientes, setExpedientes] = useState<Expediente[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch('/api/expedientes')
      .then(r => r.json())
      .then(data => { setExpedientes(Array.isArray(data) ? data : []); setLoading(false) })
  }, [])

  if (loading) return <p>Cargando...</p>

  return (
    <section>
      {(rol === 'ADMIN' || rol === 'DENTIST') && (
        <p><Link href="/expedientes/nuevo"><button>+ Nuevo expediente</button></Link></p>
      )}

      {expedientes.length === 0 ? (
        <p>No hay expedientes registrados</p>
      ) : (
        <table>
          <thead>
            <tr>
              <th>Fecha</th>
              <th>Paciente</th>
              <th>Diagnóstico</th>
              <th>Tratamiento</th>
              <th>Dentista</th>
              <th>Costo</th>
              <th>Estatus</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {expedientes.map(exp => (
              <tr key={exp.id}>
                <td>{new Date(exp.fecha).toLocaleDateString('es-MX')}</td>
                <td>
                  <Link href={`/pacientes/${exp.paciente.id}`}>
                    {exp.paciente.nombre} {exp.paciente.apellido}
                  </Link>
                </td>
                <td>{exp.diagnostico}</td>
                <td>{exp.tratamiento?.nombre || '—'}</td>
                <td>{exp.dentista.nombre}</td>
                <td>${exp.costo.toLocaleString('es-MX')}</td>
                <td>{exp.estatus}</td>
                <td><Link href={`/expedientes/${exp.id}`}>Ver detalle</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  )
}
