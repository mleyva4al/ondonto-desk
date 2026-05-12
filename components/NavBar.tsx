'use client'
// TODO: aplicar diseño
import { useSession, signOut } from 'next-auth/react'
import Link from 'next/link'

export default function NavBar() {
  const { data: session } = useSession()
  if (!session) return null

  const { rol } = session.user

  return (
    <nav>
      <header>
        <strong>OdontoDesk</strong>
        <span> — {session.user.name}</span>
        <span> [{rol}]</span>
      </header>
      <ul>
        <li><Link href="/dashboard">Dashboard</Link></li>
        <li><Link href="/pacientes">Pacientes</Link></li>
        <li><Link href="/agenda">Agenda</Link></li>
        <li><Link href="/lista-espera">Lista de espera</Link></li>
        <li><Link href="/expedientes">Expedientes</Link></li>
        <li><Link href="/cotizaciones">Cotizaciones</Link></li>
        <li><Link href="/pagos">Pagos</Link></li>
        <li><Link href="/estadisticas">Estadísticas</Link></li>
        {rol === 'ADMIN' && <li><Link href="/configuracion">Configuración</Link></li>}
      </ul>
      <button onClick={() => signOut({ callbackUrl: '/login' })}>Cerrar sesión</button>
    </nav>
  )
}
