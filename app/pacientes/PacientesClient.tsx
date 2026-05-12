'use client'
// TODO: aplicar diseño
import { useEffect, useState, useCallback } from 'react'
import Link from 'next/link'

interface Paciente {
  id: string
  nombre: string
  apellido: string
  telefono: string
  email: string | null
  createdAt: string
}

export default function PacientesClient() {
  const [pacientes, setPacientes] = useState<Paciente[]>([])
  const [q, setQ] = useState('')
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [total, setTotal] = useState(0)
  const [loading, setLoading] = useState(true)

  const fetchPacientes = useCallback(() => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '20' })
    if (q) params.set('q', q)
    fetch(`/api/pacientes?${params}`)
      .then(r => r.json())
      .then(data => {
        setPacientes(data.pacientes)
        setPages(data.pages)
        setTotal(data.total)
        setLoading(false)
      })
  }, [q, page])

  useEffect(() => { fetchPacientes() }, [fetchPacientes])

  function handleSearch(e: React.FormEvent) {
    e.preventDefault()
    setPage(1)
    fetchPacientes()
  }

  return (
    <section>
      <Link href="/pacientes/nuevo"><button>+ Nuevo paciente</button></Link>

      <form onSubmit={handleSearch}>
        <input
          type="search"
          placeholder="Buscar por nombre o teléfono..."
          value={q}
          onChange={e => { setQ(e.target.value); setPage(1) }}
        />
        <button type="submit">Buscar</button>
      </form>

      <p>Total: {total} pacientes</p>

      {loading ? <p>Cargando...</p> : (
        <table>
          <thead>
            <tr>
              <th>Nombre</th>
              <th>Teléfono</th>
              <th>Email</th>
              <th>Registro</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {pacientes.map(p => (
              <tr key={p.id}>
                <td>{p.nombre} {p.apellido}</td>
                <td>{p.telefono}</td>
                <td>{p.email || '—'}</td>
                <td>{new Date(p.createdAt).toLocaleDateString('es-MX')}</td>
                <td><Link href={`/pacientes/${p.id}`}>Ver expediente</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {pages > 1 && (
        <nav>
          <button disabled={page === 1} onClick={() => setPage(p => p - 1)}>Anterior</button>
          <span> Página {page} de {pages} </span>
          <button disabled={page === pages} onClick={() => setPage(p => p + 1)}>Siguiente</button>
        </nav>
      )}
    </section>
  )
}
