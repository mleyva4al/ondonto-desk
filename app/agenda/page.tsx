// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import AgendaClient from './AgendaClient'

export default async function AgendaPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Agenda</h1>
        <AgendaClient rol={session.user.rol} />
      </main>
    </div>
  )
}
