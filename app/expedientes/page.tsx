// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import ExpedientesClient from './ExpedientesClient'

export default async function ExpedientesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Expedientes Clínicos</h1>
        <ExpedientesClient rol={session.user.rol} />
      </main>
    </div>
  )
}
