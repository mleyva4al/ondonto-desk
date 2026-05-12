import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const pago = await prisma.pago.findFirst({
    where: { id: params.id, consultorioId: session.user.consultorioId },
    include: {
      paciente: true,
      expediente: true,
      abonos: { orderBy: { fecha: 'asc' } },
    },
  })
  if (!pago) return NextResponse.json({ error: 'No encontrado' }, { status: 404 })
  return NextResponse.json(pago)
}
