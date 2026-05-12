// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import PacienteDetailClient from './PacienteDetailClient'

export default async function PacienteDetailPage({ params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <PacienteDetailClient id={params.id} rol={session.user.rol} />
      </main>
    </div>
  )
}
