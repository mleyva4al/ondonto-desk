// TODO: aplicar diseño
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { redirect } from 'next/navigation'
import NavBar from '@/components/NavBar'
import CotizacionesClient from './CotizacionesClient'

export default async function CotizacionesPage() {
  const session = await getServerSession(authOptions)
  if (!session) redirect('/login')

  return (
    <div>
      <NavBar />
      <main>
        <h1>Cotizaciones</h1>
        <CotizacionesClient />
      </main>
    </div>
  )
}
