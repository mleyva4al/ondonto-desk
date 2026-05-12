// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import EstadisticasClient from './EstadisticasClient'

export default async function EstadisticasPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Estadísticas</h1>
        <EstadisticasClient />
      </main>
    </div>
  )
}
