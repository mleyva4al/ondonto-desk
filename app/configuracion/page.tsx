// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import ConfiguracionClient from './ConfiguracionClient'

export default async function ConfiguracionPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')
  if (session.user.rol !== 'ADMIN') redirect('/dashboard')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Configuración</h1>
        <ConfiguracionClient />
      </main>
    </div>
  )
}
