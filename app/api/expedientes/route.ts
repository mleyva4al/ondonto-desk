import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const pacienteId = searchParams.get('pacienteId')

  const where: Record<string, unknown> = {}
  if (session.user.rol === 'DENTIST') where.dentistaId = session.user.id
  if (pacienteId) where.pacienteId = pacienteId

  const expedientes = await prisma.expedienteClinico.findMany({
    where,
    include: {
      paciente: true,
      dentista: { select: { id: true, nombre: true } },
      tratamiento: true,
    },
    orderBy: { fecha: 'desc' },
    take: 50,
  })

  return NextResponse.json(expedientes)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const body = await req.json()
  const expediente = await prisma.expedienteClinico.create({
    data: { ...body, dentistaId: session.user.id },
    include: { paciente: true, tratamiento: true },
  })
  return NextResponse.json(expediente, { status: 201 })
}
