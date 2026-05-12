// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import ListaEsperaClient from './ListaEsperaClient'

export default async function ListaEsperaPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Lista de espera</h1>
        <ListaEsperaClient rol={session.user.rol} />
      </main>
    </div>
  )
}
