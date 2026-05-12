import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })

  const { searchParams } = new URL(req.url)
  const fecha = searchParams.get('fecha')
  const desde = searchParams.get('desde')
  const hasta = searchParams.get('hasta')
  const dentistaId = searchParams.get('dentistaId')

  const where: Record<string, unknown> = { consultorioId: session.user.consultorioId }
  if (dentistaId) where.dentistaId = dentistaId

  if (fecha) {
    const d = new Date(fecha)
    const start = new Date(d); start.setHours(0, 0, 0, 0)
    const end = new Date(d); end.setHours(23, 59, 59, 999)
    where.fecha = { gte: start, lte: end }
  } else if (desde && hasta) {
    where.fecha = { gte: new Date(desde), lte: new Date(hasta) }
  }

  const bloqueos = await prisma.bloqueoHorario.findMany({
    where,
    include: { dentista: { select: { id: true, nombre: true } } },
    orderBy: [{ fecha: 'asc' }, { hora_inicio: 'asc' }],
  })
  return NextResponse.json(bloqueos)
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions)
  if (!session) return NextResponse.json({ error: 'No autorizado' }, { status: 401 })
  if (session.user.rol === 'DENTIST') {
    return NextResponse.json({ error: 'Sin permiso' }, { status: 403 })
  }

  const body = await req.json()
  const { fecha, hora_inicio, hora_fin, dentistaId, motivo } = body

  if (!fecha) return NextResponse.json({ error: 'Fecha requerida' }, { status: 400 })
  if (!hora_inicio || !hora_fin) {
    return NextResponse.json({ error: 'Hora inicio y fin requeridas' }, { status: 400 })
  }
  if (hora_inicio >= hora_fin) {
    return NextResponse.json({ error: 'Hora inicio debe ser antes de hora fin' }, { status: 400 })
  }

  const bloqueo = await prisma.bloqueoHorario.create({
    data: {
      consultorioId: session.user.consultorioId,
      fecha: new Date(fecha),
      hora_inicio: String(hora_inicio),
      hora_fin: String(hora_fin),
      dentistaId: dentistaId || null,
      motivo: motivo?.trim() || null,
    },
    include: { dentista: { select: { id: true, nombre: true } } },
  })
  return NextResponse.json(bloqueo, { status: 201 })
}
