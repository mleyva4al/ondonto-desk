import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const lista = await prisma.listaEspera.findMany({
    where: { consultorioId: session.user.consultorioId },
    include: {
      paciente: true,
      dentista: { select: { id: true, nombre: true } },
    },
    orderBy: { fecha_solicitud: 'asc' },
  })
  return NextResponse.json(lista)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const item = await prisma.listaEspera.create({
    data: { ...body, consultorioId: session.user.consultorioId },
    include: { paciente: true, dentista: { select: { id: true, nombre: true } } },
  })
  return NextResponse.json(item, { status: 201 })
}
